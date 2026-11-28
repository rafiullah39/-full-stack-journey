export const JWT_SECRET = process.env.JWT_SECRET ?? 'rafis-collection-dev-secret';
export const JWT_EXPIRES_IN = '1h';
export const SIZES = ['S', 'M', 'L', 'XL'];
export const PAYMENT_METHODS = ['Cash on Delivery', 'Card', 'Bank Transfer'];
export const ORDER_STATUSES = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
export type Role = 'customer' | 'admin';
