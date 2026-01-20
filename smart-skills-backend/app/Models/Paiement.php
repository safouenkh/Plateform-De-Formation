<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Paiement extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'paiements';

    protected $fillable = [
        'inscription_id',
        'user_id',
        'montant',
        'mode_paiement',
        'statut',
        'reference_transaction',
        'date_paiement',
        'details',
    ];

    protected $casts = [
        'montant' => 'decimal:2',
        'date_paiement' => 'date',
    ];

    /**
     * Boot the model
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($paiement) {
            if (!$paiement->reference_transaction) {
                $paiement->reference_transaction = 'PAY-' . strtoupper(uniqid()) . '-' . time();
            }
        });
    }

    /**
     * Get the inscription that owns the paiement
     */
    public function inscription()
    {
        return $this->belongsTo(Inscription::class);
    }

    /**
     * Get the user that owns the paiement
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Mark paiement as complete
     */
    public function markAsComplete(): void
    {
        $this->update([
            'statut' => 'complete',
            'date_paiement' => now(),
        ]);

        // Confirm the inscription
        $this->inscription?->confirm();
    }

    /**
     * Mark paiement as failed
     */
    public function markAsFailed(): void
    {
        $this->update(['statut' => 'echoue']);
    }

    /**
     * Refund paiement
     */
    public function refund(): void
    {
        $this->update(['statut' => 'rembourse']);
        $this->inscription?->cancel();
    }

    /**
     * Scope for completed paiements
     */
    public function scopeComplete($query)
    {
        return $query->where('statut', 'complete');
    }

    /**
     * Scope for pending paiements
     */
    public function scopePending($query)
    {
        return $query->where('statut', 'en_attente');
    }

    /**
     * Scope for paiements in date range
     */
    public function scopeInDateRange($query, $startDate, $endDate)
    {
        return $query->whereBetween('date_paiement', [$startDate, $endDate]);
    }

    /**
     * Scope for paiements by mode
     */
    public function scopeByMode($query, string $mode)
    {
        return $query->where('mode_paiement', $mode);
    }
}
