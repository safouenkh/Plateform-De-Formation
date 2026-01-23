<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmation d'inscription</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .container {
            background-color: #ffffff;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            border-bottom: 3px solid #4F46E5;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .logo {
            font-size: 28px;
            font-weight: bold;
            color: #4F46E5;
        }
        .logo span {
            color: #10B981;
        }
        h1 {
            color: #1F2937;
            font-size: 24px;
            margin-bottom: 20px;
        }
        .greeting {
            font-size: 18px;
            color: #374151;
            margin-bottom: 20px;
        }
        .info-box {
            background-color: #F3F4F6;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
        .info-box h3 {
            color: #4F46E5;
            margin-top: 0;
            font-size: 18px;
            border-bottom: 1px solid #E5E7EB;
            padding-bottom: 10px;
        }
        .info-item {
            display: flex;
            margin: 10px 0;
            align-items: flex-start;
        }
        .info-label {
            font-weight: 600;
            color: #6B7280;
            min-width: 120px;
        }
        .info-value {
            color: #1F2937;
        }
        .highlight {
            background-color: #EEF2FF;
            border-left: 4px solid #4F46E5;
            padding: 15px;
            margin: 20px 0;
            border-radius: 0 8px 8px 0;
        }
        .price {
            font-size: 24px;
            font-weight: bold;
            color: #10B981;
        }
        .status {
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
        }
        .status-confirmed {
            background-color: #D1FAE5;
            color: #065F46;
        }
        .status-pending {
            background-color: #FEF3C7;
            color: #92400E;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #E5E7EB;
            color: #6B7280;
            font-size: 14px;
        }
        .btn {
            display: inline-block;
            background-color: #4F46E5;
            color: #ffffff;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            margin-top: 20px;
        }
        .btn:hover {
            background-color: #4338CA;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">Smart<span>Skills</span></div>
        </div>

        <h1>✅ Confirmation d'inscription</h1>

        <p class="greeting">
            Bonjour <strong><?php echo e($inscription->user->prenom); ?> <?php echo e($inscription->user->nom); ?></strong>,
        </p>

        <p>
            Nous avons le plaisir de confirmer votre inscription à la formation suivante :
        </p>

        <div class="info-box">
            <h3>📚 Détails de la formation</h3>
            <div class="info-item">
                <span class="info-label">Formation :</span>
                <span class="info-value"><strong><?php echo e($inscription->formation->titre); ?></strong></span>
            </div>
            <div class="info-item">
                <span class="info-label">Catégorie :</span>
                <span class="info-value"><?php echo e($inscription->formation->categorie); ?></span>
            </div>
            <div class="info-item">
                <span class="info-label">Niveau :</span>
                <span class="info-value"><?php echo e(ucfirst($inscription->formation->niveau)); ?></span>
            </div>
            <div class="info-item">
                <span class="info-label">Durée :</span>
                <span class="info-value"><?php echo e($inscription->formation->duree_heures); ?> heures</span>
            </div>
        </div>

        <?php if($inscription->horaire): ?>
        <div class="info-box">
            <h3>📅 Informations pratiques</h3>
            <div class="info-item">
                <span class="info-label">Formateur :</span>
                <span class="info-value"><?php echo e($inscription->horaire->formateur->user->prenom); ?> <?php echo e($inscription->horaire->formateur->user->nom); ?></span>
            </div>
            <div class="info-item">
                <span class="info-label">Dates :</span>
                <span class="info-value">Du <?php echo e($inscription->horaire->date_debut->format('d/m/Y')); ?> au <?php echo e($inscription->horaire->date_fin->format('d/m/Y')); ?></span>
            </div>
            <div class="info-item">
                <span class="info-label">Horaires :</span>
                <span class="info-value"><?php echo e(\Carbon\Carbon::parse($inscription->horaire->heure_debut)->format('H:i')); ?> - <?php echo e(\Carbon\Carbon::parse($inscription->horaire->heure_fin)->format('H:i')); ?></span>
            </div>
            <div class="info-item">
                <span class="info-label">Salle :</span>
                <span class="info-value"><?php echo e($inscription->horaire->salle->nom); ?> <?php if($inscription->horaire->salle->localisation): ?>- <?php echo e($inscription->horaire->salle->localisation); ?><?php endif; ?></span>
            </div>
        </div>
        <?php endif; ?>

        <div class="highlight">
            <div class="info-item">
                <span class="info-label">Montant :</span>
                <span class="info-value price"><?php echo e(number_format($inscription->montant, 2, ',', ' ')); ?> €</span>
            </div>
            <div class="info-item">
                <span class="info-label">Paiement :</span>
                <span class="info-value"><?php echo e($inscription->mode_paiement === 'en_ligne' ? 'En ligne' : 'Sur place'); ?></span>
            </div>
            <div class="info-item">
                <span class="info-label">Statut :</span>
                <span class="info-value">
                    <span class="status <?php echo e($inscription->statut === 'confirmee' ? 'status-confirmed' : 'status-pending'); ?>">
                        <?php echo e($inscription->statut === 'confirmee' ? 'Confirmée' : 'En attente'); ?>

                    </span>
                </span>
            </div>
        </div>

        <p>
            <?php if($inscription->mode_paiement === 'sur_place'): ?>
                N'oubliez pas de vous munir de votre moyen de paiement le jour de la formation.
            <?php else: ?>
                <?php if($inscription->statut !== 'confirmee'): ?>
                    Veuillez procéder au paiement pour confirmer définitivement votre inscription.
                <?php else: ?>
                    Votre paiement a été reçu avec succès.
                <?php endif; ?>
            <?php endif; ?>
        </p>

        <div style="text-align: center;">
            <a href="<?php echo e(env('FRONTEND_URL')); ?>/mes-inscriptions" class="btn">
                Voir mes inscriptions
            </a>
        </div>

        <div class="footer">
            <p>
                <strong>Smart Skills</strong> - Plateforme de formation professionnelle
            </p>
            <p>
                Si vous avez des questions, contactez-nous à<br>
                <a href="mailto:contact@smartskills.com">contact@smartskills.com</a>
            </p>
            <p style="font-size: 12px; color: #9CA3AF;">
                Cet email a été envoyé automatiquement suite à votre inscription.
            </p>
        </div>
    </div>
</body>
</html>
<?php /**PATH C:\Users\MSI\OneDrive\Bureau\Projet\smart-skills-backend\resources\views/emails/inscription-confirmation.blade.php ENDPATH**/ ?>