import {
  users,
  categories,
  products,
  favorites,
  cartItems,
  downloads,
  type User,
  type UpsertUser,
  type Category,
  type InsertCategory,
  type Product,
  type InsertProduct,
  type ProductWithCategory,
  type ProductWithFavorites,
  type CartItem,
  type Download
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, ilike, or, sql, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations - required for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Category operations
  getCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Product operations
  getProducts(options?: {
    categoryId?: string;
    genre?: string;
    search?: string;
    limit?: number;
    offset?: number;
    userId?: string;
  }): Promise<ProductWithFavorites[]>;
  getProductById(id: string, userId?: string): Promise<ProductWithFavorites | undefined>;
  getFeaturedProducts(userId?: string): Promise<ProductWithFavorites[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  
  // Favorites operations
  getFavorites(userId: string): Promise<ProductWithCategory[]>;
  toggleFavorite(userId: string, productId: string): Promise<boolean>;
  isFavorited(userId: string, productId: string): Promise<boolean>;
  
  // Cart operations
  getCart(userId: string): Promise<(CartItem & { product: Product })[]>;
  addToCart(userId: string, productId: string): Promise<CartItem>;
  removeFromCart(userId: string, productId: string): Promise<void>;
  clearCart(userId: string): Promise<void>;
  
  // Download operations
  getDownloads(userId: string): Promise<(Download & { product: Product })[]>;
  addDownload(userId: string, productId: string): Promise<Download>;
  hasDownloaded(userId: string, productId: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations - required for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  // Product operations
  async getProducts(options: {
    categoryId?: string;
    genre?: string;
    search?: string;
    limit?: number;
    offset?: number;
    userId?: string;
  } = {}): Promise<ProductWithFavorites[]> {
    const { categoryId, genre, search, limit = 20, offset = 0, userId } = options;
    
    let query = db
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        shortDescription: products.shortDescription,
        price: products.price,
        isFree: products.isFree,
        isPremiumOnly: products.isPremiumOnly,
        categoryId: products.categoryId,
        imageUrl: products.imageUrl,
        audioPreviewUrl: products.audioPreviewUrl,
        downloadUrl: products.downloadUrl,
        fileType: products.fileType,
        bpm: products.bpm,
        key: products.key,
        genre: products.genre,
        tags: products.tags,
        sampleCount: products.sampleCount,
        rating: products.rating,
        downloadCount: products.downloadCount,
        isActive: products.isActive,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
        category: categories,
        isFavorited: userId 
          ? sql<boolean>`EXISTS (SELECT 1 FROM ${favorites} WHERE ${favorites.userId} = ${userId} AND ${favorites.productId} = ${products.id})`
          : sql<boolean>`false`
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.isActive, true))
      .orderBy(desc(products.createdAt))
      .limit(limit)
      .offset(offset);

    const conditions = [eq(products.isActive, true)];
    
    if (categoryId) {
      conditions.push(eq(products.categoryId, categoryId));
    }
    
    if (genre) {
      conditions.push(eq(products.genre, genre));
    }
    
    if (search) {
      conditions.push(
        or(
          ilike(products.name, `%${search}%`),
          ilike(products.description, `%${search}%`),
          ilike(products.genre, `%${search}%`)
        )!
      );
    }
    
    if (conditions.length > 1) {
      query = query.where(and(...conditions));
    } else if (conditions.length === 1) {
      query = query.where(conditions[0]);
    }

    return await query;
  }

  async getProductById(id: string, userId?: string): Promise<ProductWithFavorites | undefined> {
    const [product] = await db
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        shortDescription: products.shortDescription,
        price: products.price,
        isFree: products.isFree,
        isPremiumOnly: products.isPremiumOnly,
        categoryId: products.categoryId,
        imageUrl: products.imageUrl,
        audioPreviewUrl: products.audioPreviewUrl,
        downloadUrl: products.downloadUrl,
        fileType: products.fileType,
        bpm: products.bpm,
        key: products.key,
        genre: products.genre,
        tags: products.tags,
        sampleCount: products.sampleCount,
        rating: products.rating,
        downloadCount: products.downloadCount,
        isActive: products.isActive,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
        category: categories,
        isFavorited: userId 
          ? sql<boolean>`EXISTS (SELECT 1 FROM ${favorites} WHERE ${favorites.userId} = ${userId} AND ${favorites.productId} = ${products.id})`
          : sql<boolean>`false`
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.id, id), eq(products.isActive, true)));

    return product;
  }

  async getFeaturedProducts(userId?: string): Promise<ProductWithFavorites[]> {
    return await db
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        shortDescription: products.shortDescription,
        price: products.price,
        isFree: products.isFree,
        isPremiumOnly: products.isPremiumOnly,
        categoryId: products.categoryId,
        imageUrl: products.imageUrl,
        audioPreviewUrl: products.audioPreviewUrl,
        downloadUrl: products.downloadUrl,
        fileType: products.fileType,
        bpm: products.bpm,
        key: products.key,
        genre: products.genre,
        tags: products.tags,
        sampleCount: products.sampleCount,
        rating: products.rating,
        downloadCount: products.downloadCount,
        isActive: products.isActive,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
        category: categories,
        isFavorited: userId 
          ? sql<boolean>`EXISTS (SELECT 1 FROM ${favorites} WHERE ${favorites.userId} = ${userId} AND ${favorites.productId} = ${products.id})`
          : sql<boolean>`false`
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.isActive, true))
      .orderBy(desc(products.downloadCount))
      .limit(8);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, productUpdate: Partial<InsertProduct>): Promise<Product> {
    const [updatedProduct] = await db
      .update(products)
      .set({ ...productUpdate, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Favorites operations
  async getFavorites(userId: string): Promise<ProductWithCategory[]> {
    return await db
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        shortDescription: products.shortDescription,
        price: products.price,
        isFree: products.isFree,
        isPremiumOnly: products.isPremiumOnly,
        categoryId: products.categoryId,
        imageUrl: products.imageUrl,
        audioPreviewUrl: products.audioPreviewUrl,
        downloadUrl: products.downloadUrl,
        fileType: products.fileType,
        bpm: products.bpm,
        key: products.key,
        genre: products.genre,
        tags: products.tags,
        sampleCount: products.sampleCount,
        rating: products.rating,
        downloadCount: products.downloadCount,
        isActive: products.isActive,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
        category: categories,
      })
      .from(favorites)
      .innerJoin(products, eq(favorites.productId, products.id))
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(favorites.userId, userId), eq(products.isActive, true)))
      .orderBy(desc(favorites.createdAt));
  }

  async toggleFavorite(userId: string, productId: string): Promise<boolean> {
    const existing = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.productId, productId)));

    if (existing.length > 0) {
      await db
        .delete(favorites)
        .where(and(eq(favorites.userId, userId), eq(favorites.productId, productId)));
      return false;
    } else {
      await db.insert(favorites).values({ userId, productId });
      return true;
    }
  }

  async isFavorited(userId: string, productId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.productId, productId)));
    return !!result;
  }

  // Cart operations
  async getCart(userId: string): Promise<(CartItem & { product: Product })[]> {
    return await db
      .select({
        id: cartItems.id,
        userId: cartItems.userId,
        productId: cartItems.productId,
        quantity: cartItems.quantity,
        createdAt: cartItems.createdAt,
        product: products
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(and(eq(cartItems.userId, userId), eq(products.isActive, true)))
      .orderBy(desc(cartItems.createdAt));
  }

  async addToCart(userId: string, productId: string): Promise<CartItem> {
    const [cartItem] = await db
      .insert(cartItems)
      .values({ userId, productId })
      .onConflictDoUpdate({
        target: [cartItems.userId, cartItems.productId],
        set: { quantity: sql`${cartItems.quantity} + 1` }
      })
      .returning();
    return cartItem;
  }

  async removeFromCart(userId: string, productId: string): Promise<void> {
    await db
      .delete(cartItems)
      .where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)));
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  // Download operations
  async getDownloads(userId: string): Promise<(Download & { product: Product })[]> {
    return await db
      .select({
        id: downloads.id,
        userId: downloads.userId,
        productId: downloads.productId,
        downloadedAt: downloads.downloadedAt,
        product: products
      })
      .from(downloads)
      .innerJoin(products, eq(downloads.productId, products.id))
      .where(eq(downloads.userId, userId))
      .orderBy(desc(downloads.downloadedAt));
  }

  async addDownload(userId: string, productId: string): Promise<Download> {
    const [download] = await db
      .insert(downloads)
      .values({ userId, productId })
      .returning();
    return download;
  }

  async hasDownloaded(userId: string, productId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(downloads)
      .where(and(eq(downloads.userId, userId), eq(downloads.productId, productId)));
    return !!result;
  }
}

export const storage = new DatabaseStorage();
