/**
 * Shared utility functions for Smart Skills application
 * Extracted to avoid code duplication across components
 */

/**
 * Get CSS classes for niveau badge
 * @param {string} niveau - 'debutant' | 'intermediaire' | 'avance'
 * @returns {string} Tailwind CSS classes
 */
export const getNiveauColor = (niveau) => {
    switch (niveau) {
        case 'debutant':
            return 'bg-green-100 text-green-800';
        case 'intermediaire':
            return 'bg-yellow-100 text-yellow-800';
        case 'avance':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-secondary-100 text-secondary-800';
    }
};

/**
 * Get display label for niveau
 * @param {string} niveau - 'debutant' | 'intermediaire' | 'avance'
 * @returns {string} French label
 */
export const getNiveauLabel = (niveau) => {
    switch (niveau) {
        case 'debutant':
            return 'Débutant';
        case 'intermediaire':
            return 'Intermédiaire';
        case 'avance':
            return 'Avancé';
        default:
            return niveau || '';
    }
};

/**
 * Get CSS classes for statut badge
 * @param {string} statut - 'confirmee' | 'en_attente' | 'annulee' | 'terminee'
 * @returns {string} Tailwind CSS classes
 */
export const getStatutColor = (statut) => {
    switch (statut) {
        case 'confirmee':
            return 'bg-green-100 text-green-800';
        case 'en_attente':
            return 'bg-yellow-100 text-yellow-800';
        case 'annulee':
            return 'bg-red-100 text-red-800';
        case 'terminee':
            return 'bg-blue-100 text-blue-800';
        default:
            return 'bg-secondary-100 text-secondary-800';
    }
};

/**
 * Get display label for statut
 * @param {string} statut - 'confirmee' | 'en_attente' | 'annulee' | 'terminee'
 * @returns {string} French label
 */
export const getStatutLabel = (statut) => {
    switch (statut) {
        case 'confirmee':
            return 'Confirmée';
        case 'en_attente':
            return 'En attente';
        case 'annulee':
            return 'Annulée';
        case 'terminee':
            return 'Terminée';
        default:
            return statut || '';
    }
};

/**
 * Get CSS classes for paiement statut badge
 * @param {string} statut - 'complete' | 'en_attente' | 'echoue' | 'rembourse'
 * @returns {string} Tailwind CSS classes
 */
export const getPaiementStatutColor = (statut) => {
    switch (statut) {
        case 'complete':
            return 'bg-green-100 text-green-800';
        case 'en_attente':
            return 'bg-yellow-100 text-yellow-800';
        case 'echoue':
            return 'bg-red-100 text-red-800';
        case 'rembourse':
            return 'bg-blue-100 text-blue-800';
        default:
            return 'bg-secondary-100 text-secondary-800';
    }
};

/**
 * Get display label for paiement statut
 * @param {string} statut - 'complete' | 'en_attente' | 'echoue' | 'rembourse'
 * @returns {string} French label
 */
export const getPaiementStatutLabel = (statut) => {
    switch (statut) {
        case 'complete':
            return 'Complété';
        case 'en_attente':
            return 'En attente';
        case 'echoue':
            return 'Échoué';
        case 'rembourse':
            return 'Remboursé';
        default:
            return statut || '';
    }
};

/**
 * Format date to French locale
 * @param {string|Date} date - Date to format
 * @param {object} options - Intl.DateTimeFormat options
 * @returns {string} Formatted date string
 */
export const formatDate = (date, options = {}) => {
    if (!date) return '';

    const defaultOptions = {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        ...options
    };

    try {
        return new Date(date).toLocaleDateString('fr-FR', defaultOptions);
    } catch {
        return '';
    }
};

/**
 * Format date to short format (DD/MM/YYYY)
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date string
 */
export const formatDateShort = (date) => {
    if (!date) return '';

    try {
        return new Date(date).toLocaleDateString('fr-FR');
    } catch {
        return '';
    }
};

/**
 * Format price with Euro symbol
 * @param {number|string} price - Price to format
 * @returns {string} Formatted price string
 */
export const formatPrice = (price) => {
    if (price === null || price === undefined) return '';

    const numPrice = typeof price === 'string' ? parseFloat(price) : price;

    if (isNaN(numPrice)) return '';

    return `${numPrice.toLocaleString('fr-FR')} €`;
};

/**
 * Format duration in hours
 * @param {number} hours - Duration in hours
 * @returns {string} Formatted duration string
 */
export const formatDuration = (hours) => {
    if (!hours) return '';
    return `${hours}h`;
};

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export const truncateText = (text, maxLength = 100) => {
    if (!text || text.length <= maxLength) return text || '';
    return text.substring(0, maxLength).trim() + '...';
};

/**
 * Get role display label
 * @param {string} role - 'admin' | 'formateur' | 'utilisateur'
 * @returns {string} French label
 */
export const getRoleLabel = (role) => {
    switch (role) {
        case 'admin':
            return 'Administrateur';
        case 'formateur':
            return 'Formateur';
        case 'utilisateur':
            return 'Utilisateur';
        default:
            return role || '';
    }
};

/**
 * Get role badge color
 * @param {string} role - 'admin' | 'formateur' | 'utilisateur'
 * @returns {string} Tailwind CSS classes
 */
export const getRoleColor = (role) => {
    switch (role) {
        case 'admin':
            return 'bg-red-100 text-red-800';
        case 'formateur':
            return 'bg-blue-100 text-blue-800';
        case 'utilisateur':
            return 'bg-green-100 text-green-800';
        default:
            return 'bg-secondary-100 text-secondary-800';
    }
};
