<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Horaire extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'horaires';

    protected $fillable = [
        'formation_id',
        'formateur_id',
        'salle_id',
        'date_debut',
        'date_fin',
        'heure_debut',
        'heure_fin',
        'jour_semaine',
        'statut',
        'notes',
    ];

    protected $casts = [
        'date_debut' => 'date',
        'date_fin' => 'date',
        'heure_debut' => 'datetime:H:i',
        'heure_fin' => 'datetime:H:i',
    ];

    /**
     * Get the formation that owns the horaire
     */
    public function formation()
    {
        return $this->belongsTo(Formation::class);
    }

    /**
     * Get the formateur that owns the horaire
     */
    public function formateur()
    {
        return $this->belongsTo(Formateur::class);
    }

    /**
     * Get the salle that owns the horaire
     */
    public function salle()
    {
        return $this->belongsTo(Salle::class);
    }

    /**
     * Get inscriptions for this horaire
     */
    public function inscriptions()
    {
        return $this->hasMany(Inscription::class);
    }

    /**
     * Get formatted date range
     */
    public function getDateRangeAttribute(): string
    {
        return $this->date_debut->format('d/m/Y') . ' - ' . $this->date_fin->format('d/m/Y');
    }

    /**
     * Get formatted time range
     */
    public function getTimeRangeAttribute(): string
    {
        return $this->heure_debut->format('H:i') . ' - ' . $this->heure_fin->format('H:i');
    }

    /**
     * Scope for upcoming horaires
     */
    public function scopeUpcoming($query)
    {
        return $query->where('date_debut', '>=', now()->toDateString());
    }

    /**
     * Scope for horaires by statut
     */
    public function scopeByStatut($query, string $statut)
    {
        return $query->where('statut', $statut);
    }

    /**
     * Scope for horaires within date range
     */
    public function scopeInDateRange($query, $startDate, $endDate)
    {
        return $query->where('date_debut', '>=', $startDate)
            ->where('date_fin', '<=', $endDate);
    }
}
