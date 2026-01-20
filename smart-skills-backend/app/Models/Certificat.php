<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Certificat extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'certificats';

    protected $fillable = [
        'user_id',
        'formation_id',
        'inscription_id',
        'numero_certificat',
        'date_emission',
        'date_expiration',
        'nom_beneficiaire',
        'prenom_beneficiaire',
        'type_formation',
        'niveau',
        'duree_formation',
        'note_finale',
        'mention',
        'fichier_pdf',
        'contenu',
    ];

    protected $casts = [
        'date_emission' => 'date',
        'date_expiration' => 'date',
        'note_finale' => 'decimal:2',
    ];

    /**
     * Boot the model
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($certificat) {
            if (!$certificat->numero_certificat) {
                $certificat->numero_certificat = 'CERT-' . strtoupper(uniqid()) . '-' . date('Y');
            }
            $certificat->date_emission = $certificat->date_emission ?? now();
        });
    }

    /**
     * Get the user that owns the certificat
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the formation that owns the certificat
     */
    public function formation()
    {
        return $this->belongsTo(Formation::class);
    }

    /**
     * Get the inscription that owns the certificat
     */
    public function inscription()
    {
        return $this->belongsTo(Inscription::class);
    }

    /**
     * Get full name of beneficiary
     */
    public function getFullNameAttribute(): string
    {
        return "{$this->prenom_beneficiaire} {$this->nom_beneficiaire}";
    }

    /**
     * Get mention based on note
     */
    public static function getMentionFromNote(?float $note): ?string
    {
        if ($note === null) {
            return null;
        }

        if ($note >= 16) {
            return 'Excellent';
        } elseif ($note >= 14) {
            return 'Très Bien';
        } elseif ($note >= 12) {
            return 'Bien';
        } elseif ($note >= 10) {
            return 'Passable';
        }

        return null;
    }

    /**
     * Generate certificate content
     */
    public function generateContent(): string
    {
        $niveauLabel = match ($this->niveau) {
            'debutant' => 'Débutant',
            'intermediaire' => 'Intermédiaire',
            'avance' => 'Avancé',
            default => $this->niveau,
        };

        $content = "CERTIFICAT DE FORMATION\n\n";
        $content .= "Nous certifions que\n\n";
        $content .= "{$this->prenom_beneficiaire} {$this->nom_beneficiaire}\n\n";
        $content .= "a suivi avec succès la formation\n\n";
        $content .= "\"{$this->type_formation}\"\n\n";
        $content .= "Niveau : {$niveauLabel}\n";
        $content .= "Durée : {$this->duree_formation} heures\n";
        
        if ($this->note_finale) {
            $content .= "Note finale : {$this->note_finale}/20\n";
        }
        
        if ($this->mention) {
            $content .= "Mention : {$this->mention}\n";
        }

        $content .= "\nCertificat N° : {$this->numero_certificat}\n";
        $content .= "Délivré le : {$this->date_emission->format('d/m/Y')}\n";

        return $content;
    }

    /**
     * Scope for certificats by user
     */
    public function scopeByUser($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }

    /**
     * Scope for certificats by formation
     */
    public function scopeByFormation($query, int $formationId)
    {
        return $query->where('formation_id', $formationId);
    }
}
