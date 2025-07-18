import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import CV from '@/models/CV';
import User from '@/models/User';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    await connectDB();

    // Vérifier que l'utilisateur est admin
    const user = await User.findOne({ email: session.user.email });
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Accès refusé - Admin uniquement' }, { status: 403 });
    }

    // Récupérer tous les CVs avec les informations utilisateur
    const cvs = await CV.find({})
      .populate('userId', 'name email')
      .sort({ uploadedAt: -1 })
      .select('-extractedText'); // Exclure le texte complet

    // Calculer des statistiques
    const stats = await CV.aggregate([
      {
        $group: {
          _id: null,
          averageScore: { $avg: '$score' },
          totalCVs: { $sum: 1 },
          highScoreCVs: {
            $sum: { $cond: [{ $gte: ['$score', 70] }, 1, 0] }
          },
          mediumScoreCVs: {
            $sum: { $cond: [{ $and: [{ $gte: ['$score', 40] }, { $lt: ['$score', 70] }] }, 1, 0] }
          },
          lowScoreCVs: {
            $sum: { $cond: [{ $lt: ['$score', 40] }, 1, 0] }
          }
        }
      }
    ]);

    return NextResponse.json({
      cvs,
      stats: stats[0] || {
        averageScore: 0,
        totalCVs: 0,
        highScoreCVs: 0,
        mediumScoreCVs: 0,
        lowScoreCVs: 0
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Erreur lors de la récupération des CVs admin:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

// Mettre à jour le statut d'un CV
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    await connectDB();

    // Vérifier que l'utilisateur est admin
    const user = await User.findOne({ email: session.user.email });
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Accès refusé - Admin uniquement' }, { status: 403 });
    }

    const { cvId, status, note } = await request.json();

    if (!cvId) {
      return NextResponse.json({ error: 'ID du CV requis' }, { status: 400 });
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (note !== undefined) updateData.adminNote = note;

    const updatedCV = await CV.findByIdAndUpdate(
      cvId,
      updateData,
      { new: true }
    ).populate('userId', 'name email');

    if (!updatedCV) {
      return NextResponse.json({ error: 'CV non trouvé' }, { status: 404 });
    }

    return NextResponse.json({ 
      message: 'CV mis à jour avec succès',
      cv: updatedCV 
    }, { status: 200 });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du CV:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
