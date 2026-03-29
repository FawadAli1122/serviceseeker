export type UserRole = 'customer' | 'provider' | 'admin'
export type UserStatus = 'active' | 'suspended'
export type ProviderType = 'individual' | 'business'
export type ProfileStatus = 'pending' | 'approved' | 'rejected' | 'suspended'
export type ListingStatus = 'active' | 'inactive' | 'closed'
export type ReviewStatus = 'pending' | 'approved' | 'rejected'
export type CategoryRequestStatus = 'pending' | 'approved' | 'rejected'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: UserRole
          status: UserStatus
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          icon: string
          description: string | null
          is_active: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['categories']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['categories']['Insert']>
      }
      service_providers: {
        Row: {
          id: string
          user_id: string | null
          category_id: string
          provider_type: ProviderType
          business_name: string
          description: string
          location: string
          area: string | null
          contact_phone: string | null
          whatsapp: string | null
          website: string | null
          image_url: string | null
          status: ProfileStatus
          avg_rating: number
          total_reviews: number
          is_featured: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['service_providers']['Row'], 'id' | 'avg_rating' | 'total_reviews' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['service_providers']['Insert']>
      }
      job_listings: {
        Row: {
          id: string
          user_id: string
          category_id: string
          title: string
          description: string
          location: string
          area: string | null
          budget: string | null
          status: ListingStatus
          expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['job_listings']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['job_listings']['Insert']>
      }
      reviews: {
        Row: {
          id: string
          provider_id: string
          user_id: string
          rating: number
          comment: string | null
          status: ReviewStatus
          is_visible: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['reviews']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['reviews']['Insert']>
      }
      conversations: {
        Row: {
          id: string
          user1_id: string
          user2_id: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['conversations']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['conversations']['Insert']>
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          sender_id: string
          content: string
          is_read: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['messages']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['messages']['Insert']>
      }
      inquiries: {
        Row: {
          id: string
          provider_id: string
          user_id: string | null
          name: string
          email: string | null
          phone: string
          message: string
          is_read: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['inquiries']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['inquiries']['Insert']>
      }
      category_requests: {
        Row: {
          id: string
          user_id: string
          name: string
          icon: string | null
          description: string | null
          status: CategoryRequestStatus
          admin_note: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['category_requests']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['category_requests']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean }
    }
    Enums: {
      user_role: UserRole
      user_status: UserStatus
      provider_type: ProviderType
      profile_status: ProfileStatus
      listing_status: ListingStatus
      review_status: ReviewStatus
      category_request_status: CategoryRequestStatus
    }
  }
}

// Convenience types
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Category = Database['public']['Tables']['categories']['Row']
export type ServiceProvider = Database['public']['Tables']['service_providers']['Row']
export type JobListing = Database['public']['Tables']['job_listings']['Row']
export type Review = Database['public']['Tables']['reviews']['Row']
export type Conversation = Database['public']['Tables']['conversations']['Row']
export type Message = Database['public']['Tables']['messages']['Row']
export type Inquiry = Database['public']['Tables']['inquiries']['Row']
export type CategoryRequest = Database['public']['Tables']['category_requests']['Row']

// Extended types with relations
export type ServiceProviderWithCategory = ServiceProvider & {
  categories: Category
}

export type ServiceProviderWithProfile = ServiceProvider & {
  categories: Category
  profiles: Profile | null
}

export type JobListingWithCategory = JobListing & {
  categories: Category
  profiles: Pick<Profile, 'full_name' | 'avatar_url'>
}

export type ReviewWithProfile = Review & {
  profiles: Pick<Profile, 'full_name' | 'avatar_url'>
}

export type MessageWithSender = Message & {
  profiles: Pick<Profile, 'full_name' | 'avatar_url'>
}

export type ConversationWithUsers = Conversation & {
  user1: Pick<Profile, 'id' | 'full_name' | 'avatar_url'>
  user2: Pick<Profile, 'id' | 'full_name' | 'avatar_url'>
  messages: Message[]
}
