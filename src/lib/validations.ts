import { z } from 'zod'

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  role: z.enum(['customer', 'provider']).default('customer'),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const providerProfileSchema = z.object({
  categoryId: z.string().uuid('Please select a category'),
  providerType: z.enum(['individual', 'business']),
  businessName: z.string().min(2, 'Name must be at least 2 characters').max(150),
  description: z.string().min(20, 'Description must be at least 20 characters').max(2000),
  location: z.string().min(1, 'Please select your location'),
  area: z.string().max(100).optional(),
  contactPhone: z.string().max(20).optional(),
  whatsapp: z.string().max(20).optional(),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
})

export const jobListingSchema = z.object({
  categoryId: z.string().uuid('Please select a category'),
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  description: z.string().min(20, 'Description must be at least 20 characters').max(2000),
  location: z.string().min(1, 'Please select your location'),
  area: z.string().max(100).optional(),
  budget: z.string().max(100).optional(),
  expiresAt: z.string().optional(),
})

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(10, 'Comment must be at least 10 characters').max(1000).optional(),
})

export const inquirySchema = z.object({
  name: z.string().min(2, 'Name is required').max(100),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().min(7, 'Phone number is required').max(20),
  message: z.string().min(10, 'Message must be at least 10 characters').max(1000),
})

export const categoryRequestSchema = z.object({
  name: z.string().min(2, 'Category name is required').max(100),
  icon: z.string().max(10).optional(),
  description: z.string().max(500).optional(),
})

export const messageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(2000),
})

export const categorySchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
  icon: z.string().max(10),
  description: z.string().max(500).optional(),
  isActive: z.boolean().default(true),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ProviderProfileInput = z.infer<typeof providerProfileSchema>
export type JobListingInput = z.infer<typeof jobListingSchema>
export type ReviewInput = z.infer<typeof reviewSchema>
export type InquiryInput = z.infer<typeof inquirySchema>
export type CategoryRequestInput = z.infer<typeof categoryRequestSchema>
export type MessageInput = z.infer<typeof messageSchema>
export type CategoryInput = z.infer<typeof categorySchema>
