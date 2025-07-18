import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(request: NextRequest) {
  try {
    const { nom, prenom, email, password, telephone, sexe } = await request.json();

    // Validation des données
    if (!nom || !prenom || !email || !password || !telephone || !sexe) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      );
    }

    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Adresse email invalide' },
        { status: 400 }
      );
    }

    // Validation du mot de passe (minimum 6 caractères)
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Le mot de passe doit contenir au moins 6 caractères' },
        { status: 400 }
      );
    }

    await dbConnect();

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Un utilisateur avec cet email existe déjà' },
        { status: 409 }
      );
    }

    // Créer le nouvel utilisateur avec le rôle "user" par défaut
    // Le mot de passe sera automatiquement haché par le middleware pre('save')
    const newUser = new User({
      nom: nom.trim(),
      prenom: prenom.trim(),
      email: email.toLowerCase().trim(),
      password: password, // Le middleware pre('save') s'occupera du hachage
      telephone: telephone.trim(),
      sexe,
      role: 'user' // Rôle par défaut pour les inscriptions
    });

    await newUser.save();

    // Retourner l'utilisateur créé (sans le mot de passe)
    const userResponse = {
      _id: newUser._id,
      nom: newUser.nom,
      prenom: newUser.prenom,
      email: newUser.email,
      telephone: newUser.telephone,
      sexe: newUser.sexe,
      role: newUser.role,
      createdAt: newUser.createdAt
    };

    return NextResponse.json(
      { 
        message: 'Compte créé avec succès',
        user: userResponse 
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
