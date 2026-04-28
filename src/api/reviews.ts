import { customerApiFetch } from './client';

const API_URL = process.env.VITE_API_URL || 'http://localhost:8080';

export interface Review {
  ID: number;
  user_name: string;
  rating: number;
  comment: string;
  CreatedAt: string;
}

export async function getReviews(): Promise<Review[]> {
  const res = await fetch(`${API_URL}/api/reviews`);
  if (!res.ok) return [];
  return res.json();
}

export async function createReview(rating: number, comment: string): Promise<Review> {
  return customerApiFetch<Review>('/api/reviews', {
    method: 'POST',
    body: JSON.stringify({ rating, comment }),
  });
}
