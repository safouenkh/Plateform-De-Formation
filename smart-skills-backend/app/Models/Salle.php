<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Salle extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'salles';

    protected $fillable = [
        'nom',
        'localisation',
        'capacite',
        'equipements',
        'is_active',
    ];

    protected $casts = [
        'capacite' => 'integer',
        'is_active' => 'boolean',
    ];

    /**
     * Get the horaires for the salle
     */
    public function horaires()
    {
        return $this->hasMany(Horaire::class);
    }

    /**
     * Check if salle is available for a specific date and time
     */
    public function isAvailable($dateDebut, $dateFin, $heureDebut, $heureFin, $excludeHoraireId = null): bool
    {
        $query = $this->horaires()
            ->where(function ($q) use ($dateDebut, $dateFin) {
                $q->whereBetween('date_debut', [$dateDebut, $dateFin])
                    ->orWhereBetween('date_fin', [$dateDebut, $dateFin])
                    ->orWhere(function ($q2) use ($dateDebut, $dateFin) {
                        $q2->where('date_debut', '<=', $dateDebut)
                            ->where('date_fin', '>=', $dateFin);
                    });
            })
            ->where(function ($q) use ($heureDebut, $heureFin) {
                $q->whereBetween('heure_debut', [$heureDebut, $heureFin])
                    ->orWhereBetween('heure_fin', [$heureDebut, $heureFin])
                    ->orWhere(function ($q2) use ($heureDebut, $heureFin) {
                        $q2->where('heure_debut', '<=', $heureDebut)
                            ->where('heure_fin', '>=', $heureFin);
                    });
            })
            ->whereIn('statut', ['planifie', 'en_cours']);

        if ($excludeHoraireId) {
            $query->where('id', '!=', $excludeHoraireId);
        }

        return $query->count() === 0;
    }

    /**
     * Scope for active salles
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope for salles with minimum capacity
     */
    public function scopeMinCapacity($query, int $capacity)
    {
        return $query->where('capacite', '>=', $capacity);
    }
}
