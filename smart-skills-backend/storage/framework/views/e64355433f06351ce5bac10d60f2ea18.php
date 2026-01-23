<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bienvenue sur Smart Skills</title>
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
        .welcome-message {
            background-color: #EEF2FF;
            border-left: 4px solid #4F46E5;
            padding: 20px;
            margin: 20px 0;
            border-radius: 0 8px 8px 0;
        }
        .welcome-message p {
            margin: 0;
            color: #4338CA;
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
        .role-badge {
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
        }
        .role-utilisateur {
            background-color: #DBEAFE;
            color: #1E40AF;
        }
        .role-formateur {
            background-color: #D1FAE5;
            color: #065F46;
        }
        .features {
            margin: 25px 0;
        }
        .features h3 {
            color: #4F46E5;
            margin-bottom: 15px;
        }
        .feature-item {
            display: flex;
            align-items: flex-start;
            margin: 12px 0;
            padding: 10px;
            background-color: #F9FAFB;
            border-radius: 8px;
        }
        .feature-icon {
            font-size: 20px;
            margin-right: 12px;
        }
        .feature-text {
            color: #374151;
        }
        .cta-button {
            display: inline-block;
            background-color: #4F46E5;
            color: #ffffff !important;
            text-decoration: none;
            padding: 14px 30px;
            border-radius: 8px;
            font-weight: 600;
            margin: 20px 0;
            text-align: center;
        }
        .cta-button:hover {
            background-color: #4338CA;
        }
        .cta-container {
            text-align: center;
            margin: 30px 0;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #E5E7EB;
            color: #6B7280;
            font-size: 14px;
        }
        .footer a {
            color: #4F46E5;
            text-decoration: none;
        }
        .social-links {
            margin: 15px 0;
        }
        .social-links a {
            margin: 0 10px;
            color: #6B7280;
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">Smart<span>Skills</span></div>
            <p style="color: #6B7280; margin: 5px 0 0 0;">Plateforme de formation professionnelle</p>
        </div>

        <h1>🎉 Bienvenue sur Smart Skills !</h1>

        <p class="greeting">Bonjour <?php echo e($user->prenom); ?> <?php echo e($user->nom); ?>,</p>

        <div class="welcome-message">
            <p><strong>Félicitations !</strong> Votre inscription sur la plateforme Smart Skills a été effectuée avec succès.</p>
        </div>

        <div class="info-box">
            <h3>📋 Vos informations de compte</h3>
            
            <div class="info-item">
                <span class="info-label">Nom complet :</span>
                <span class="info-value"><?php echo e($user->prenom); ?> <?php echo e($user->nom); ?></span>
            </div>
            
            <div class="info-item">
                <span class="info-label">Email :</span>
                <span class="info-value"><?php echo e($user->email); ?></span>
            </div>
            
            <?php if($user->telephone): ?>
            <div class="info-item">
                <span class="info-label">Téléphone :</span>
                <span class="info-value"><?php echo e($user->telephone); ?></span>
            </div>
            <?php endif; ?>
            
            <?php if($user->ville): ?>
            <div class="info-item">
                <span class="info-label">Ville :</span>
                <span class="info-value"><?php echo e($user->ville); ?></span>
            </div>
            <?php endif; ?>
            
            <div class="info-item">
                <span class="info-label">Type de compte :</span>
                <span class="info-value">
                    <?php if($user->role === 'formateur'): ?>
                        <span class="role-badge role-formateur">Formateur</span>
                    <?php else: ?>
                        <span class="role-badge role-utilisateur">Étudiant</span>
                    <?php endif; ?>
                </span>
            </div>
            
            <div class="info-item">
                <span class="info-label">Date d'inscription :</span>
                <span class="info-value"><?php echo e($user->created_at->format('d/m/Y à H:i')); ?></span>
            </div>
        </div>

        <div class="features">
            <h3>🚀 Ce que vous pouvez faire maintenant</h3>
            
            <?php if($user->role === 'formateur'): ?>
            <div class="feature-item">
                <span class="feature-icon">📚</span>
                <span class="feature-text"><strong>Créer des formations</strong> - Partagez votre expertise avec nos étudiants</span>
            </div>
            <div class="feature-item">
                <span class="feature-icon">📅</span>
                <span class="feature-text"><strong>Planifier des sessions</strong> - Organisez vos horaires de formation</span>
            </div>
            <div class="feature-item">
                <span class="feature-icon">👥</span>
                <span class="feature-text"><strong>Suivre vos étudiants</strong> - Gérez les inscriptions et les progrès</span>
            </div>
            <?php else: ?>
            <div class="feature-item">
                <span class="feature-icon">🔍</span>
                <span class="feature-text"><strong>Explorer les formations</strong> - Découvrez notre catalogue complet</span>
            </div>
            <div class="feature-item">
                <span class="feature-icon">📝</span>
                <span class="feature-text"><strong>S'inscrire aux formations</strong> - Choisissez les cours qui vous intéressent</span>
            </div>
            <div class="feature-item">
                <span class="feature-icon">🎓</span>
                <span class="feature-text"><strong>Obtenir des certificats</strong> - Validez vos compétences acquises</span>
            </div>
            <?php endif; ?>
            <div class="feature-item">
                <span class="feature-icon">💬</span>
                <span class="feature-text"><strong>Recevoir des recommandations</strong> - Formations personnalisées selon vos intérêts</span>
            </div>
        </div>

        <div class="cta-container">
            <a href="<?php echo e(config('app.frontend_url', 'http://localhost:5173')); ?>" class="cta-button">
                Accéder à mon espace
            </a>
        </div>

        <p style="color: #6B7280; text-align: center;">
            Vous pouvez vous connecter à tout moment avec votre email et mot de passe.
        </p>

        <div class="footer">
            <p>Merci de faire confiance à Smart Skills pour votre développement professionnel !</p>
            <div class="social-links">
                <a href="#">Facebook</a> |
                <a href="#">LinkedIn</a> |
                <a href="#">Twitter</a>
            </div>
            <p style="margin-top: 15px; font-size: 12px;">
                © <?php echo e(date('Y')); ?> Smart Skills. Tous droits réservés.<br>
                <a href="#">Politique de confidentialité</a> | <a href="#">Conditions d'utilisation</a>
            </p>
            <p style="font-size: 11px; color: #9CA3AF; margin-top: 10px;">
                Cet email a été envoyé automatiquement suite à votre inscription.<br>
                Si vous n'êtes pas à l'origine de cette inscription, veuillez nous contacter.
            </p>
        </div>
    </div>
</body>
</html>
<?php /**PATH C:\Users\MSI\OneDrive\Bureau\Projet\smart-skills-backend\resources\views/emails/bienvenue-plateforme.blade.php ENDPATH**/ ?>