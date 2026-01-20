<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'password',
        'role',
        'telephone',
        'adresse',
        'ville',
        'date_naissance',
        'photo',
        'is_active',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'date_naissance' => 'date',
        'is_active' => 'boolean',
    ];

    /**
     * Get full name attribute
     */
    public function getFullNameAttribute(): string
    {
        return "{$this->prenom} {$this->nom}";
    }

    /**
     * Check if user is admin
     */
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * Check if user is formateur
     */
    public function isFormateur(): bool
    {
        return $this->role === 'formateur';
    }

    /**
     * Check if user is regular user
     */
    public function isUtilisateur(): bool
    {
        return $this->role === 'utilisateur';
    }

    /**
     * Get the formateur profile if exists
     */
    public function formateur()
    {
        return $this->hasOne(Formateur::class);
    }

    /**
     * Get user inscriptions
     */
    public function inscriptions()
    {
        return $this->hasMany(Inscription::class);
    }

    /**
     * Get user paiements
     */
    public function paiements()
    {
        return $this->hasMany(Paiement::class);
    }

    /**
     * Get user certificats
     */
    public function certificats()
    {
        return $this->hasMany(Certificat::class);
    }

    /**
     * Get user recommandations
     */
    public function recommandations()
    {
        return $this->hasMany(Recommandation::class);
    }

    /**
     * Get formations through inscriptions
     */
    public function formations()
    {
        return $this->belongsToMany(Formation::class, 'inscriptions')
            ->withPivot(['date_inscription', 'statut', 'mode_paiement', 'montant'])
            ->withTimestamps();
    }

    /**
     * Scope for active users
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope for users by role
     */
    public function scopeByRole($query, string $role)
    {
        return $query->where('role', $role);
    }
}
