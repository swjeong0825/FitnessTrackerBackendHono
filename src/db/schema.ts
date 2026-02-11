import { sql } from 'drizzle-orm'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email'),
  firstName: text('first_name'),
  lastName: text('last_name'),
  imageUrl: text('image_url'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
})

export const userEntitlements = sqliteTable(
  'user_entitlements',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id),
    tier: text('tier').notNull(), // free/pro
    status: text('status').notNull(), // active/grace/expired/revoked
    expiresAt: integer('expires_at'), // unix epoch seconds
    source: text('source').notNull(), // apple/google/web
    originalTransactionId: text('original_transaction_id'), // prevents duplicate processing
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('user_entitlements_user_id_idx').on(table.userId),
    index('user_entitlements_status_idx').on(table.status),
    uniqueIndex('user_entitlements_original_transaction_id_idx').on(table.originalTransactionId),
  ]
)

export const categories = sqliteTable(
  'categories',
  {
    id: text('id').primaryKey(),
    ownerUserId: text('owner_user_id')
      .notNull()
      .references(() => users.id),
    name: text('name').notNull(),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
    deletedAt: text('deleted_at'),
  },
  (table) => [index('categories_owner_user_id_idx').on(table.ownerUserId)]
)

export const resources = sqliteTable(
  'resources',
  {
    id: text('id').primaryKey(),
    ownerUserId: text('owner_user_id')
      .notNull()
      .references(() => users.id),
    categoryId: text('category_id')
      .notNull()
      .references(() => categories.id),
    title: text('title').notNull(),
    url: text('url').notNull(),
    status: text('status').notNull(),
    targetResourceCompletionCount: integer('target_resource_completion_count'),
    expirationDays: integer('expiration_days'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
    deletedAt: text('deleted_at'),
  },
  (table) => [
    index('resources_owner_category_idx').on(table.ownerUserId, table.categoryId),
  ]
)

export const resourceCompletions = sqliteTable(
  'resource_completions',
  {
    id: text('id').primaryKey(),
    ownerUserId: text('owner_user_id')
      .notNull()
      .references(() => users.id),
    resourceId: text('resource_id')
      .notNull()
      .references(() => resources.id),
    date: text('date').notNull(),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
    deletedAt: text('deleted_at'),
  },
  (table) => [
    index('resource_completions_owner_date_idx').on(table.ownerUserId, table.date),
    index('resource_completions_owner_resource_date_idx').on(
      table.ownerUserId,
      table.resourceId,
      table.date
    ),
    uniqueIndex('resource_completions_unique_active')
      .on(table.ownerUserId, table.resourceId, table.date)
      .where(sql`${table.deletedAt} IS NULL`),
  ]
)

// Default template tables for new user initialization
export const defaultCategories = sqliteTable(
  'default_categories',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  }
)

export const defaultResources = sqliteTable(
  'default_resources',
  {
    id: text('id').primaryKey(),
    categoryId: text('category_id')
      .notNull()
      .references(() => defaultCategories.id),
    title: text('title').notNull(),
    url: text('url').notNull(),
    status: text('status').notNull(),
    targetResourceCompletionCount: integer('target_resource_completion_count').notNull(),
    expirationDays: integer('expiration_days'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('default_resources_category_idx').on(table.categoryId),
  ]
)
