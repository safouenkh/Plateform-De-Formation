import { useState, useEffect } from 'react';
import { formateursAPI, horairesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FiBook, FiCalendar, FiMapPin, FiClock, FiUsers } from 'react-icons/fi';

const FormateurFormations = () => {
  const { user } = useAuth();
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFormations();
  }, []);

  const loadFormations = async () => {
    try {
      // Récupérer les horaires du formateur pour avoir ses formations
      const response = await horairesAPI.getAll({ formateur_id: user?.formateur?.id });
      const horairesData = response.data?.data || response.data || [];
      const horaires = Array.isArray(horairesData) ? horairesData : [];
      
      // Grouper par formation
      const formationsMap = new Map();
      horaires.forEach(h => {
        if (h.formation && !formationsMap.has(h.formation.id)) {
          formationsMap.set(h.formation.id, {
            ...h.formation,
            horaires: []
          });
        }
        if (h.formation) {
          formationsMap.get(h.formation.id).horaires.push(h);
        }
      });

      setFormations(Array.from(formationsMap.values()));
    } catch (error) {
      console.error('Erreur:', error);
      // Données de démonstration
      setFormations([
        {
          id: 1,
          titre: 'HTML & CSS - Les Fondamentaux',
          categorie: 'HTML/CSS',
          niveau: 'debutant',
          duree_heures: 35,
          horaires: [
            { id: 1, jour_semaine: 'lundi', heure_debut: '09:00', heure_fin: '12:30', salle: { nom: 'Salle Ada Lovelace' } }
          ]
        },
        {
          id: 2,
          titre: 'JavaScript - De Zéro à Héros',
          categorie: 'JavaScript',
          niveau: 'debutant',
          duree_heures: 50,
          horaires: [
            { id: 2, jour_semaine: 'mardi', heure_debut: '14:00', heure_fin: '17:30', salle: { nom: 'Salle Alan Turing' } }
          ]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getNiveauColor = (niveau) => {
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

  const getNiveauLabel = (niveau) => {
    switch (niveau) {
      case 'debutant': return 'Débutant';
      case 'intermediaire': return 'Intermédiaire';
      case 'avance': return 'Avancé';
      default: return niveau;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-secondary-800">Mes formations</h1>
        <p className="text-secondary-500">Formations que vous dispensez</p>
      </div>

      {formations.length === 0 ? (
        <div className="card text-center py-12">
          <FiBook className="mx-auto text-secondary-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-secondary-700 mb-2">
            Aucune formation assignée
          </h3>
          <p className="text-secondary-500">
            Vous n'avez pas encore de formations assignées
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {formations.map(formation => (
            <div key={formation.id} className="card">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`badge ${getNiveauColor(formation.niveau)}`}>
                      {getNiveauLabel(formation.niveau)}
                    </span>
                    <span className="badge badge-secondary">{formation.categorie}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-secondary-800">
                    {formation.titre}
                  </h3>
                  <p className="text-secondary-500 text-sm flex items-center gap-1 mt-1">
                    <FiClock /> {formation.duree_heures} heures
                  </p>
                </div>
              </div>

              {/* Horaires */}
              {formation.horaires && formation.horaires.length > 0 && (
                <div className="border-t border-secondary-100 pt-4">
                  <h4 className="font-medium text-secondary-700 mb-3 flex items-center gap-2">
                    <FiCalendar /> Sessions programmées
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {formation.horaires.map(horaire => (
                      <div key={horaire.id} className="p-3 bg-secondary-50 rounded-lg">
                        <p className="font-medium text-secondary-800 capitalize">
                          {horaire.jour_semaine}
                        </p>
                        <p className="text-sm text-secondary-500">
                          {horaire.heure_debut} - {horaire.heure_fin}
                        </p>
                        {horaire.salle && (
                          <p className="text-sm text-secondary-500 flex items-center gap-1 mt-1">
                            <FiMapPin size={12} /> {horaire.salle.nom}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FormateurFormations;
