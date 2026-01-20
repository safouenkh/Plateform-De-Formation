<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Recommandation extends Model
{
    use HasFactory;

    protected $table = 'recommandations';

    protected $fillable = [
        'user_id',
        'reponses_questionnaire',
        'formations_recommandees',
        'score_niveau',
        'niveau_estime',
        'domaines_interet',
        'objectifs',
        'analyse',
    ];

    protected $casts = [
        'reponses_questionnaire' => 'array',
        'formations_recommandees' => 'array',
        'domaines_interet' => 'array',
        'objectifs' => 'array',
    ];

    /**
     * Get the user that owns the recommandation
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get recommended formations as models
     */
    public function getFormationsAttribute()
    {
        $ids = $this->formations_recommandees ?? [];
        return Formation::whereIn('id', $ids)->get();
    }

    /**
     * Calculate level from score
     */
    public static function getNiveauFromScore(int $score): string
    {
        if ($score >= 70) {
            return 'avance';
        } elseif ($score >= 40) {
            return 'intermediaire';
        }
        return 'debutant';
    }

    /**
     * Scope for recommandations by user
     */
    public function scopeByUser($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }

    /**
     * Get latest recommandation for user
     */
    public function scopeLatestForUser($query, int $userId)
    {
        return $query->where('user_id', $userId)->latest()->first();
    }
}
