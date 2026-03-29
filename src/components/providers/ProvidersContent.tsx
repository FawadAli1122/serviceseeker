import Link from 'next/link'
import { Search, SlidersHorizontal, Star, MapPin } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Badge } from '@/components/ui/badge'
import type { Category } from '@/types/database'

interface ProvidersContentProps {
  searchParams: {
    category?: string
    location?: string
    q?: string
    sort?: string
    page?: string
  }
  categories: Category[]
}

const PAGE_SIZE = 12

export async function ProvidersContent({ searchParams, categories }: ProvidersContentProps) {
  const supabase = await createClient()
  const page = parseInt(searchParams.page || '1') - 1
  const from = page * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  let query = supabase
    .from('service_providers')
    .select('*, categories(name, icon, slug)', { count: 'exact' })
    .eq('status', 'approved')

  if (searchParams.category) {
    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', searchParams.category)
      .single()
    if (cat) query = query.eq('category_id', cat.id)
  }

  if (searchParams.location) {
    query = query.ilike('location', `%${searchParams.location}%`)
  }

  if (searchParams.q) {
    query = query.or(
      `business_name.ilike.%${searchParams.q}%,description.ilike.%${searchParams.q}%`
    )
  }

  if (searchParams.sort === 'rating') {
    query = query.order('avg_rating', { ascending: false })
  } else {
    query = query.order('created_at', { ascending: false })
  }

  const { data: providers, count } = await query.range(from, to)
  const totalPages = Math.ceil((count || 0) / PAGE_SIZE)
  const activeCategory = categories.find((c) => c.slug === searchParams.category)

  return (
    <div className="container py-6">
      {/* Filters Bar */}
      <div className="flex flex-wrap gap-3 mb-6">
        {/* Search */}
        <form method="get" className="flex gap-2 flex-1 min-w-[200px]">
          {searchParams.category && (
            <input type="hidden" name="category" value={searchParams.category} />
          )}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              name="q"
              defaultValue={searchParams.q}
              placeholder="Search providers..."
              className="h-10 w-full pl-9 pr-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
          >
            Search
          </button>
        </form>

        {/* Sort */}
        <form method="get">
          {searchParams.q && <input type="hidden" name="q" value={searchParams.q} />}
          {searchParams.category && <input type="hidden" name="category" value={searchParams.category} />}
          <select
            name="sort"
            defaultValue={searchParams.sort}
            onChange={(e) => (e.target.form as HTMLFormElement)?.submit()}
            className="h-10 px-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Newest First</option>
            <option value="rating">Highest Rated</option>
          </select>
        </form>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        <Link
          href="/providers"
          className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
            !searchParams.category
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-background hover:bg-muted border-border'
          }`}
        >
          All
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/providers?category=${cat.slug}${searchParams.q ? `&q=${searchParams.q}` : ''}`}
            className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors flex items-center gap-1 ${
              searchParams.category === cat.slug
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background hover:bg-muted border-border'
            }`}
          >
            {cat.icon} {cat.name}
          </Link>
        ))}
      </div>

      {/* Results header */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">
          {count} provider{count !== 1 ? 's' : ''} found
          {activeCategory && ` in ${activeCategory.name}`}
        </p>
        {(searchParams.q || searchParams.category || searchParams.location) && (
          <Link href="/providers" className="text-sm text-primary hover:underline">
            Clear filters
          </Link>
        )}
      </div>

      {/* Grid */}
      {providers && providers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {providers.map((provider) => {
            const cat = provider.categories as unknown as Category
            return (
              <Link
                key={provider.id}
                href={`/providers/${provider.id}`}
                className="group block bg-card rounded-xl border hover:shadow-md transition-all overflow-hidden"
              >
                <div className="aspect-[4/2] bg-muted flex items-center justify-center text-5xl overflow-hidden">
                  {provider.image_url ? (
                    <img
                      src={provider.image_url}
                      alt={provider.business_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{cat?.icon || '🔧'}</span>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors line-clamp-1">
                      {provider.business_name}
                    </h3>
                    {provider.is_featured && (
                      <Badge variant="info" className="text-xs shrink-0">Featured</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{cat?.name}</p>
                  {provider.total_reviews > 0 && (
                    <div className="flex items-center gap-1 mb-2">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs font-medium">{provider.avg_rating.toFixed(1)}</span>
                      <span className="text-xs text-muted-foreground">({provider.total_reviews})</span>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{provider.description}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    <span className="truncate">{provider.location}{provider.area && `, ${provider.area}`}</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🔍</p>
          <h3 className="font-semibold text-lg mb-1">No providers found</h3>
          <p className="text-muted-foreground text-sm">Try adjusting your search or filters</p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/providers?${new URLSearchParams({ ...searchParams, page: String(p) })}`}
              className={`w-9 h-9 flex items-center justify-center rounded-md border text-sm font-medium transition-colors ${
                p === page + 1
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background hover:bg-muted'
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
