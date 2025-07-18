import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/projet_cv';

if (!MONGODB_URI) {
  throw new Error('Veuillez définir MONGODB_URI dans .env.local');
}

// Interface pour le cache global de Mongoose
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Déclaration du type global pour éviter les erreurs TypeScript
declare global {
  var mongoose: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongoose || { conn: null, promise: null };

if (!global.mongoose) {
  global.mongoose = cached;
}

async function dbConnect(): Promise<typeof mongoose> {
  // Si on a déjà une connexion, on la retourne
  if (cached.conn) {
    return cached.conn;
  }

  // Si on n'a pas de promesse de connexion, on en crée une
  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log('✅ Connexion MongoDB établie');
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('❌ Erreur de connexion MongoDB:', e);
    throw e;
  }

  return cached.conn;
}

export default dbConnect;
