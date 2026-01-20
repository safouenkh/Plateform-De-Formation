<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Formation extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'formations';

    protected $fillable = [
        'titre',
        'description',
        'categorie',
        'niveau',
        'duree_heures',
        'prix',
        'places_max',
        'places_disponibles',
        'image',
        'prerequis',
        'objectifs',
        'programme',
        'is_active',
        'is_featured',
    ];

    protected $casts = [
        'prix' => 'decimal:2',
        'prerequis' => 'array',
        'objectifs' => 'array',
        'programme' => 'array',
        'is_active' => 'boolean',
        'is_featured' => 'boolean',
    ];

    /**
     * Get the horaires for the formation
     */
    public function horaires()
    {
        return $this->hasMany(Horaire::class);
    }

    /**
     * Get the inscriptions for the formation
     */
    public function inscriptions()
    {
        return $this->hasMany(Inscription::class);
    }

    /**
     * Get the certificats for the formation
     */
    public function certificats()
    {
        return $this->hasMany(Certificat::class);
    }

    /**
     * Get users through inscriptions
     */
    public function users()
    {
        return $this->belongsToMany(User::class, 'inscriptions')
            ->withPivot(['date_inscription', 'statut', 'mode_paiement', 'montant'])
            ->withTimestamps();
    }

    /**
     * Get formateurs through horaires
     */
    public function formateurs()
    {
        return $this->hasManyThrough(
            Formateur::class,
            Horaire::class,
            'formation_id',
            'id',
            'id',
            'formateur_id'
        );
    }

    /**
     * Check if formation has available places
     */
    public function hasAvailablePlaces(): bool
    {
        return $this->places_disponibles > 0;
    }

    /**
     * Decrement available places
     */
    public function decrementPlaces(): void
    {
        if ($this->places_disponibles > 0) {
            $this->decrement('places_disponibles');
        }
    }

    /**
     * Increment available places
     */
    public function incrementPlaces(): void
    {
        if ($this->places_disponibles < $this->places_max) {
            $this->increment('places_disponibles');
        }
    }

    /**
     * Scope for active formations
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope for featured formations
     */
    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    /**
     * Scope for formations by categorie
     */
    public function scopeByCategorie($query, string $categorie)
    {
        return $query->where('categorie', $categorie);
    }

    /**
     * Scope for formations by niveau
     */
    public function scopeByNiveau($query, string $niveau)
    {
        return $query->where('niveau', $niveau);
    }

    /**
     * Scope for available formations (with places)
     */
    public function scopeAvailable($query)
    {
        return $query->where('places_disponibles', '>', 0);
    }

    /**
     * Scope for search
     */
    public function scopeSearch($query, string $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('titre', 'like', "%{$search}%")
                ->orWhere('description', 'like', "%{$search}%")
                ->orWhere('categorie', 'like', "%{$search}%");
        });
    }
}
