'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Star, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'

export function ReviewForm({ providerId }: { providerId: string }) {
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (rating === 0) {
      toast({ variant: 'destructive', title: 'Please select a rating' })
      return
    }
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast({ variant: 'destructive', title: 'Please sign in to leave a review' })
      setLoading(false)
      return
    }
    const { error } = await supabase.from('reviews').insert({
      provider_id: providerId,
      user_id: user.id,
      rating,
      comment: comment.trim() || null,
    })
    setLoading(false)

    if (error) {
      toast({ variant: 'destructive', title: 'Failed to submit review', description: error.message })
      return
    }

    toast({ title: 'Review submitted!', description: 'Your review is pending approval.' })
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="bg-muted/40 rounded-lg p-4 mb-4">
      <h3 className="font-medium mb-3">Leave a Review</h3>
      <div className="flex gap-1 mb-3">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
          >
            <Star
              className={`h-6 w-6 transition-colors ${
                star <= (hovered || rating)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-muted-foreground'
              }`}
            />
          </button>
        ))}
        {rating > 0 && (
          <span className="ml-2 text-sm text-muted-foreground self-center">
            {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
          </span>
        )}
      </div>
      <div className="mb-3">
        <Label htmlFor="comment">Comment (optional)</Label>
        <Textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience..."
          rows={3}
          className="mt-1"
        />
      </div>
      <Button type="submit" size="sm" disabled={loading || rating === 0}>
        {loading && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
        Submit Review
      </Button>
    </form>
  )
}
