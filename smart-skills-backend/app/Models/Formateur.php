<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Formateur extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'formateurs';

    protected $fillable = [
        'user_id',
        'specialite',
        'bio',
        'niveau_experience',
        'competences',
        'tarif_horaire',
        'cv',
        'disponible',
        'diplomes',
        'diplomes_fichiers',
    ];

    protected $casts = [
        'competences' => 'array',
        'tarif_horaire' => 'decimal:2',
        'disponible' => 'boolean',
        'diplomes_fichiers' => 'array',
    ];

    /**
     * Get the user that owns the formateur profile
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the horaires for the formateur
     */
    public function horaires()
    {
        return $this->hasMany(Horaire::class);
    }

    /**
     * Get formations through horaires
     */
    public function formations()
    {
        return $this->hasManyThrough(
            Formation::class,
            Horaire::class,
            'formateur_id',
            'id',
            'id',
            'formation_id'
        );
    }

    /**
     * Get full name from user relation
     */
    public function getFullNameAttribute(): string
    {
        return $this->user ? $this->user->full_name : '';
    }

    /**
     * Get email from user relation
     */
    public function getEmailAttribute(): string
    {
        return $this->user ? $this->user->email : '';
    }

    /**
     * Scope for available formateurs
     */
    public function scopeDisponible($query)
    {
        return $query->where('disponible', true);
    }

    /**
     * Scope for formateurs by specialite
     */
    public function scopeBySpecialite($query, string $specialite)
    {
        return $query->where('specialite', 'like', "%{$specialite}%");
    }
}
