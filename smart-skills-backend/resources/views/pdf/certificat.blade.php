<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Certificat de Formation</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Times New Roman', serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }
        .certificate {
            background: #fff;
            width: 100%;
            max-width: 1000px;
            padding: 40px;
            position: relative;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }
        .border-outer {
            border: 3px solid #1a365d;
            padding: 10px;
        }
        .border-inner {
            border: 1px solid #2c5282;
            padding: 40px;
            text-align: center;
        }
        .corner {
            position: absolute;
            width: 100px;
            height: 100px;
            border: 3px solid #d4af37;
        }
        .corner-tl { top: 50px; left: 50px; border-right: none; border-bottom: none; }
        .corner-tr { top: 50px; right: 50px; border-left: none; border-bottom: none; }
        .corner-bl { bottom: 50px; left: 50px; border-right: none; border-top: none; }
        .corner-br { bottom: 50px; right: 50px; border-left: none; border-top: none; }
        
        .header {
            margin-bottom: 30px;
        }
        .logo {
            font-size: 36px;
            font-weight: bold;
            color: #4F46E5;
            letter-spacing: 2px;
        }
        .logo span {
            color: #10B981;
        }
        .title {
            font-size: 48px;
            color: #1a365d;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 8px;
            margin: 20px 0;
            font-family: 'Georgia', serif;
        }
        .subtitle {
            font-size: 18px;
            color: #4a5568;
            font-style: italic;
            margin-bottom: 30px;
        }
        .certify-text {
            font-size: 16px;
            color: #4a5568;
            margin: 20px 0;
        }
        .recipient-name {
            font-size: 42px;
            color: #1a365d;
            font-family: 'Brush Script MT', cursive;
            margin: 20px 0;
            padding: 10px 0;
            border-bottom: 2px solid #d4af37;
            display: inline-block;
        }
        .formation-title {
            font-size: 28px;
            color: #2c5282;
            font-weight: bold;
            margin: 20px 0;
            padding: 15px;
            background: linear-gradient(to right, transparent, #ebf8ff, transparent);
        }
        .details {
            display: flex;
            justify-content: center;
            gap: 60px;
            margin: 30px 0;
            flex-wrap: wrap;
        }
        .detail-item {
            text-align: center;
        }
        .detail-label {
            font-size: 12px;
            color: #718096;
            text-transform: uppercase;
            letter-spacing: 2px;
        }
        .detail-value {
            font-size: 18px;
            color: #1a365d;
            font-weight: bold;
            margin-top: 5px;
        }
        .mention {
            display: inline-block;
            padding: 8px 30px;
            background: linear-gradient(135deg, #d4af37, #f6e05e);
            color: #744210;
            font-weight: bold;
            font-size: 16px;
            border-radius: 25px;
            margin: 20px 0;
            text-transform: uppercase;
            letter-spacing: 2px;
        }
        .certificate-number {
            font-size: 12px;
            color: #a0aec0;
            margin-top: 30px;
            letter-spacing: 1px;
        }
        .signatures {
            display: flex;
            justify-content: space-around;
            margin-top: 50px;
            padding-top: 30px;
        }
        .signature {
            text-align: center;
            width: 200px;
        }
        .signature-line {
            border-top: 2px solid #1a365d;
            margin-top: 60px;
            padding-top: 10px;
        }
        .signature-name {
            font-weight: bold;
            color: #1a365d;
        }
        .signature-title {
            font-size: 12px;
            color: #718096;
        }
        .seal {
            position: absolute;
            bottom: 100px;
            right: 100px;
            width: 100px;
            height: 100px;
            border: 3px solid #d4af37;
            border-radius: 50%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            background: linear-gradient(135deg, #fefce8, #fef3c7);
        }
        .seal-text {
            font-size: 10px;
            color: #92400e;
            text-transform: uppercase;
            font-weight: bold;
        }
        .seal-year {
            font-size: 20px;
            color: #78350f;
            font-weight: bold;
        }
        .date {
            margin-top: 20px;
            font-size: 14px;
            color: #4a5568;
        }
    </style>
</head>
<body>
    <div class="certificate">
        <div class="corner corner-tl"></div>
        <div class="corner corner-tr"></div>
        <div class="corner corner-bl"></div>
        <div class="corner corner-br"></div>
        
        <div class="border-outer">
            <div class="border-inner">
                <div class="header">
                    <div class="logo">Smart<span>Skills</span></div>
                </div>

                <h1 class="title">Certificat</h1>
                <p class="subtitle">de Formation Professionnelle</p>

                <p class="certify-text">Nous certifions que</p>

                <h2 class="recipient-name">{{ $certificat->prenom_beneficiaire }} {{ $certificat->nom_beneficiaire }}</h2>

                <p class="certify-text">a suivi avec succès la formation</p>

                <h3 class="formation-title">« {{ $certificat->type_formation }} »</h3>

                <div class="details">
                    <div class="detail-item">
                        <div class="detail-label">Niveau</div>
                        <div class="detail-value">
                            @switch($certificat->niveau)
                                @case('debutant')
                                    Débutant
                                    @break
                                @case('intermediaire')
                                    Intermédiaire
                                    @break
                                @case('avance')
                                    Avancé
                                    @break
                                @default
                                    {{ ucfirst($certificat->niveau) }}
                            @endswitch
                        </div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Durée</div>
                        <div class="detail-value">{{ $certificat->duree_formation }} heures</div>
                    </div>
                    @if($certificat->note_finale)
                    <div class="detail-item">
                        <div class="detail-label">Note</div>
                        <div class="detail-value">{{ number_format($certificat->note_finale, 1) }}/20</div>
                    </div>
                    @endif
                </div>

                @if($certificat->mention)
                <div class="mention">Mention : {{ $certificat->mention }}</div>
                @endif

                <p class="date">
                    Délivré le {{ $certificat->date_emission->format('d/m/Y') }}
                </p>

                <p class="certificate-number">
                    Certificat N° {{ $certificat->numero_certificat }}
                </p>

                <div class="signatures">
                    <div class="signature">
                        <div class="signature-line">
                            <div class="signature-name">Le Directeur</div>
                            <div class="signature-title">Smart Skills</div>
                        </div>
                    </div>
                    <div class="signature">
                        <div class="signature-line">
                            <div class="signature-name">Le Formateur</div>
                            <div class="signature-title">Responsable pédagogique</div>
                        </div>
                    </div>
                </div>

                <div class="seal">
                    <span class="seal-text">Certifié</span>
                    <span class="seal-year">{{ $certificat->date_emission->format('Y') }}</span>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
