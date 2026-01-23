import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { formationsAPI } from '../services/api';
import { getNiveauColor, getNiveauLabel } from '../utils/utils';
import { FiSearch, FiFilter, FiBook, FiClock, FiUsers, FiX, FiCalendar, FiArrowRight } from 'react-icons/fi';
const Formations = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    categorie: searchParams.get('categorie') || '',
    niveau: searchParams.get('niveau') || '',
  });
  const [showFilters, setShowFilters] = useState(false);

  const categories = [
    'HTML/CSS', 'JavaScript', 'React', 'PHP', 'Laravel',
    'SQL', 'Node.js', 'TypeScript', 'Full Stack', 'Git'
  ];

  const niveaux = [
    { value: 'debutant', label: 'Débutant' },
    { value: 'intermediaire', label: 'Intermédiaire' },
    { value: 'avance', label: 'Avancé' },
  ];

  useEffect(() => {
    loadFormations();
  }, [filters]);

  const loadFormations = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.categorie) params.categorie = filters.categorie;
      if (filters.niveau) params.niveau = filters.niveau;

      const response = await formationsAPI.getAll(params);
      // Laravel pagination returns data inside response.data.data.data
      const result = response.data?.data;
      const data = result?.data || result || response.data || [];
      setFormations(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erreur chargement formations:', error);
      setFormations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = useCallback((key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    // Update URL params
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const clearFilters = useCallback(() => {
    setFilters({ search: '', categorie: '', niveau: '' });
    setSearchParams({});
  }, [setSearchParams]);

  const hasActiveFilters = useMemo(() =>
    filters.search || filters.categorie || filters.niveau,
    [filters]
  );

  // Use local getNiveauLabel that leverages the niveaux array for this component
  const getLocalNiveauLabel = useCallback((niveau) => {
    const found = niveaux.find(n => n.value === niveau);
    return found ? found.label : getNiveauLabel(niveau);
  }, []);

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Header */}
      <div className="bg-white border-b border-secondary-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-secondary-800 mb-2">
            Catalogue des formations
          </h1>
          <p className="text-secondary-600">
            Découvrez toutes nos formations en développement web
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters - Desktop */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="card sticky top-24">
              <h2 className="font-semibold text-secondary-800 mb-4 flex items-center gap-2">
                <FiFilter /> Filtres
              </h2>

              {/* Search */}
              <div className="mb-6">
                <label className="label">Recherche</label>
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
                  <input
                    type="text"
                    className="input pl-10"
                    placeholder="Rechercher..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                  />
                </div>
              </div>

              {/* Catégorie */}
              <div className="mb-6">
                <label className="label">Catégorie</label>
                <select
                  className="input"
                  value={filters.categorie}
                  onChange={(e) => handleFilterChange('categorie', e.target.value)}
                >
                  <option value="">Toutes les catégories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Niveau */}
              <div className="mb-6">
                <label className="label">Niveau</label>
                <select
                  className="input"
                  value={filters.niveau}
                  onChange={(e) => handleFilterChange('niveau', e.target.value)}
                >
                  <option value="">Tous les niveaux</option>
                  {niveaux.map(n => (
                    <option key={n.value} value={n.value}>{n.label}</option>
                  ))}
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-primary-600 text-sm hover:underline flex items-center gap-1"
                >
                  <FiX size={14} /> Effacer les filtres
                </button>
              )}
            </div>
          </aside>

          {/* Mobile Filter Button */}
          <div className="lg:hidden">
            <button
              onClick={() => setShowFilters(true)}
              className="btn btn-secondary w-full flex items-center justify-center gap-2"
            >
              <FiFilter /> Filtres
              {hasActiveFilters && (
                <span className="bg-primary-600 text-white text-xs px-2 py-0.5 rounded-full">
                  {[filters.search, filters.categorie, filters.niveau].filter(Boolean).length}
                </span>
              )}
            </button>
          </div>

          {/* Mobile Filters Modal */}
          {showFilters && (
            <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
              <div className="bg-white w-full rounded-t-2xl p-6 animate-slideIn">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="font-semibold text-secondary-800">Filtres</h2>
                  <button onClick={() => setShowFilters(false)}>
                    <FiX size={24} />
                  </button>
                </div>

                {/* Search */}
                <div className="mb-4">
                  <label className="label">Recherche</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Rechercher..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                  />
                </div>

                {/* Catégorie */}
                <div className="mb-4">
                  <label className="label">Catégorie</label>
                  <select
                    className="input"
                    value={filters.categorie}
                    onChange={(e) => handleFilterChange('categorie', e.target.value)}
                  >
                    <option value="">Toutes les catégories</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Niveau */}
                <div className="mb-6">
                  <label className="label">Niveau</label>
                  <select
                    className="input"
                    value={filters.niveau}
                    onChange={(e) => handleFilterChange('niveau', e.target.value)}
                  >
                    <option value="">Tous les niveaux</option>
                    {niveaux.map(n => (
                      <option key={n.value} value={n.value}>{n.label}</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-4">
                  {hasActiveFilters && (
                    <button
                      onClick={clearFilters}
                      className="btn btn-secondary flex-1"
                    >
                      Effacer
                    </button>
                  )}
                  <button
                    onClick={() => setShowFilters(false)}
                    className="btn btn-primary flex-1"
                  >
                    Appliquer
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Formations Grid */}
          <div className="flex-1">
            {/* Results count */}
            <div className="mb-6">
              <p className="text-secondary-600">
                {loading ? 'Chargement...' : `${formations.length} formation(s) trouvée(s)`}
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="card animate-pulse">
                    <div className="h-32 bg-secondary-200 rounded-lg mb-4"></div>
                    <div className="h-4 bg-secondary-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-secondary-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : formations.length === 0 ? (
              <div className="card text-center py-12">
                <FiBook className="mx-auto text-secondary-300 mb-4" size={48} />
                <h3 className="text-lg font-semibold text-secondary-700 mb-2">
                  Aucune formation trouvée
                </h3>
                <p className="text-secondary-500 mb-4">
                  Essayez de modifier vos critères de recherche
                </p>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="btn btn-primary">
                    Effacer les filtres
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {formations.map((formation) => (
                  <Link
                    key={formation.id}
                    to={`/formations/${formation.id}`}
                    className="card card-hover group"
                  >
                    <div className="h-32 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg mb-4 flex items-center justify-center">
                      <FiBook className="text-white opacity-50" size={40} />
                    </div>

                    <div className="flex items-center gap-2 mb-2">
                      <span className={`badge ${getNiveauColor(formation.niveau)}`}>
                        {getLocalNiveauLabel(formation.niveau)}
                      </span>
                      <span className="badge badge-secondary">{formation.categorie}</span>
                      {formation.is_featured && (
                        <span className="badge badge-primary">Populaire</span>
                      )}
                    </div>

                    <h3 className="text-lg font-semibold text-secondary-800 mb-2 group-hover:text-primary-600 transition-colors">
                      {formation.titre}
                    </h3>

                    <p className="text-secondary-600 text-sm mb-4 line-clamp-2">
                      {formation.description}
                    </p>

                    <div className="flex flex-col gap-2 w-full mt-3">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-secondary-500 text-xs">
                        <span className="flex items-center gap-1">
                          <FiClock /> {formation.duree_heures}h
                        </span>
                        <span className="flex items-center gap-1">
                          <FiUsers /> {formation.places_disponibles} places
                        </span>
                      </div>
                      {formation.horaires && formation.horaires.length > 0 ? (
                        <div className="flex items-center gap-2 bg-primary-50 px-3 py-1.5 rounded-lg border border-primary-100">
                          <FiCalendar className="text-primary-600" size={14} />
                          <div className="text-xs">
                            <p className="font-bold text-primary-700">
                              {new Date(formation.horaires[0].date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                            </p>
                            <p className="text-primary-600 opacity-80">
                              {formation.horaires[0].heure_debut.split(':').slice(0, 2).join(':')} - {formation.horaires[0].heure_fin.split(':').slice(0, 2).join(':')}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 bg-secondary-50 px-3 py-1.5 rounded-lg border border-secondary-100">
                          <FiCalendar className="text-secondary-400" size={14} />
                          <span className="text-xs text-secondary-500 font-medium italic">
                            Sessions prochainement disponibles
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-xl font-bold text-primary-600">
                          {formation.prix} €
                        </p>
                        <span className="text-primary-600 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                          Détails <FiArrowRight size={14} />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Formations;
