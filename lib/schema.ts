import { pgTable, text, timestamp, uuid, json, boolean, integer } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name'),
  image: text('image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const organizations = pgTable('organizations', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  tenantId: text('tenant_id').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const meetings = pgTable('meetings', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  fileKey: text('file_key').notNull(),
  fileName: text('file_name').notNull(),
  userId: uuid('user_id').notNull().references(() => users.id),
  organizationId: uuid('organization_id').references(() => organizations.id),
  status: text('status', { enum: ['pending', 'processing', 'completed', 'failed'] }).notNull().default('pending'),
  metadata: json('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const files = pgTable('files', {
  id: uuid('id').primaryKey().defaultRandom(),
  meetingId: uuid('meeting_id').notNull().references(() => meetings.id),
  fileName: text('file_name').notNull(),
  fileKey: text('file_key').notNull(),
  fileSize: integer('file_size'),
  mimeType: text('mime_type'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const transcripts = pgTable('transcripts', {
  id: uuid('id').primaryKey().defaultRandom(),
  meetingId: uuid('meeting_id').notNull().references(() => meetings.id),
  content: text('content').notNull(),
  language: text('language').default('en'),
  confidence: text('confidence'), // JSON string of confidence scores
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const transcriptSegments = pgTable('transcript_segments', {
  id: uuid('id').primaryKey().defaultRandom(),
  transcriptId: uuid('transcript_id').notNull().references(() => transcripts.id),
  startTime: integer('start_time').notNull(), // in seconds
  endTime: integer('end_time').notNull(), // in seconds
  speaker: text('speaker'),
  content: text('content').notNull(),
  confidence: text('confidence'), // JSON string of confidence scores
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const momDocuments = pgTable('mom_documents', {
  id: uuid('id').primaryKey().defaultRandom(),
  meetingId: uuid('meeting_id').notNull().references(() => meetings.id),
  summary: text('summary').notNull(),
  keyPoints: json('key_points').notNull(), // Array of key points
  decisions: json('decisions').notNull(), // Array of decisions made
  participants: json('participants').notNull(), // Array of participant names
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const actionItems = pgTable('action_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  meetingId: uuid('meeting_id').notNull().references(() => meetings.id),
  momDocumentId: uuid('mom_document_id').references(() => momDocuments.id),
  description: text('description').notNull(),
  assignee: text('assignee'),
  dueDate: timestamp('due_date'),
  priority: text('priority', { enum: ['low', 'medium', 'high'] }).default('medium'),
  status: text('status', { enum: ['pending', 'in_progress', 'completed', 'cancelled'] }).default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  meetings: many(meetings),
}))

export const organizationsRelations = relations(organizations, ({ many }) => ({
  meetings: many(meetings),
}))

export const meetingsRelations = relations(meetings, ({ one, many }) => ({
  user: one(users, {
    fields: [meetings.userId],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [meetings.organizationId],
    references: [organizations.id],
  }),
  files: many(files),
  transcripts: many(transcripts),
  momDocuments: many(momDocuments),
  actionItems: many(actionItems),
}))

export const filesRelations = relations(files, ({ one }) => ({
  meeting: one(meetings, {
    fields: [files.meetingId],
    references: [meetings.id],
  }),
}))

export const transcriptsRelations = relations(transcripts, ({ one, many }) => ({
  meeting: one(meetings, {
    fields: [transcripts.meetingId],
    references: [meetings.id],
  }),
  segments: many(transcriptSegments),
}))

export const transcriptSegmentsRelations = relations(transcriptSegments, ({ one }) => ({
  transcript: one(transcripts, {
    fields: [transcriptSegments.transcriptId],
    references: [transcripts.id],
  }),
}))

export const momDocumentsRelations = relations(momDocuments, ({ one, many }) => ({
  meeting: one(meetings, {
    fields: [momDocuments.meetingId],
    references: [meetings.id],
  }),
  actionItems: many(actionItems),
}))

export const actionItemsRelations = relations(actionItems, ({ one }) => ({
  meeting: one(meetings, {
    fields: [actionItems.meetingId],
    references: [meetings.id],
  }),
  momDocument: one(momDocuments, {
    fields: [actionItems.momDocumentId],
    references: [momDocuments.id],
  }),
}))
