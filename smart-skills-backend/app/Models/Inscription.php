<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Inscription extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'inscriptions';

    protected $fillable = [
        'user_id',
        'formation_id',
        'horaire_id',
        'date_inscription',
        'statut',
        'mode_paiement',
        'montant',
        'notes',
        'certificat_path',
    ];

    protected $casts = [
        'date_inscription' => 'date',
        'montant' => 'decimal:2',
    ];

    protected $appends = ['certificat_url'];

    /**
     * Get the certificat URL.
     */
    public function getCertificatUrlAttribute()
    {
        return $this->certificat_path ? asset('storage/' . $this->certificat_path) : null;
    }

    /**
     * Boot the model
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($inscription) {
            $inscription->date_inscription = $inscription->date_inscription ?? now();
        });
    }

    /**
     * Get the user that owns the inscription
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the formation that owns the inscription
     */
    public function formation()
    {
        return $this->belongsTo(Formation::class);
    }

    /**
     * Get the horaire that owns the inscription
     */
    public function horaire()
    {
        return $this->belongsTo(Horaire::class);
    }

    /**
     * Get the paiement for the inscription
     */
    public function paiement()
    {
        return $this->hasOne(Paiement::class);
    }

    /**
     * Get the certificat for the inscription
     */
    public function certificat()
    {
        return $this->hasOne(Certificat::class);
    }

    /**
     * Check if inscription is paid
     */
    public function isPaid(): bool
    {
        return $this->paiement && $this->paiement->statut === 'complete';
    }

    /**
     * Confirm inscription
     */
    public function confirm(): void
    {
        $this->update(['statut' => 'confirmee']);
    }

    /**
     * Cancel inscription
     */
    public function cancel(): void
    {
        $this->update(['statut' => 'annulee']);
        $this->formation?->incrementPlaces();
    }

    /**
     * Complete inscription
     */
    public function complete(): void
    {
        $this->update(['statut' => 'terminee']);
    }

    /**
     * Scope for inscriptions by statut
     */
    public function scopeByStatut($query, string $statut)
    {
        return $query->where('statut', $statut);
    }

    /**
     * Scope for confirmed inscriptions
     */
    public function scopeConfirmed($query)
    {
        return $query->where('statut', 'confirmee');
    }

    /**
     * Scope for pending inscriptions
     */
    public function scopePending($query)
    {
        return $query->where('statut', 'en_attente');
    }

    /**
     * Scope for inscriptions in date range
     */
    public function scopeInDateRange($query, $startDate, $endDate)
    {
        return $query->whereBetween('date_inscription', [$startDate, $endDate]);
    }
}
