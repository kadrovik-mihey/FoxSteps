import {sqliteTable,text,integer,primaryKey} from 'drizzle-orm/sqlite-core';
export const pupils=sqliteTable('pupils',{
 id:text('id').primaryKey(),owner:text('owner').notNull(),name:text('name').notNull(),avatar:integer('avatar').notNull(),assigned:text('assigned').notNull().default(''),created:integer('created').notNull()
});
export const study=sqliteTable('study',{
 pupil:text('pupil').notNull().references(()=>pupils.id,{onDelete:'cascade'}),lesson:text('lesson').notNull(),step:integer('step').notNull(),errors:integer('errors').notNull(),best:integer('best').notNull(),runs:integer('runs').notNull(),updated:integer('updated').notNull(),miss:text('miss').notNull().default(''),version:integer('version').notNull()
},t=>[primaryKey({columns:[t.pupil,t.lesson]})])
