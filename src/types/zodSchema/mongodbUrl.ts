import { z } from 'zod'

// Matches both standard "mongodb://" and "mongodb+srv://" protocols
const mongodbUriRegex =
  /^mongodb(\+srv)?:\/\/(?:(?<username>[^:]+)(?::(?<password>[^@]+))?@)?(?<host>[^/]+)(?:\/(?<database>[^?]+)?)?(?:\?(?<options>.+))?$/

export const mongodbUrlSchema = z.string().regex(mongodbUriRegex, {
  message: "Invalid MongoDB connection string format. Must start with 'mongodb://' or 'mongodb+srv://'",
})
