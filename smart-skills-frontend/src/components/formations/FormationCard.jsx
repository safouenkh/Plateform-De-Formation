import { Link } from 'react-router-dom';
import { FiClock, FiUsers, FiBook, FiArrowRight } from 'react-icons/fi';

const FormationCard = ({ formation }) => {
  const getNiveauColor = (niveau) => {
    switch (niveau) {
      case 'debutant': return 'bg-green-100 text-green-800';
      case 'intermediaire': return 'bg-yellow-100 text-yellow-800';
      case 'avance': return 'bg-red-100 text-red-800';
      default: return 'bg-secondary-100 text-secondary-800';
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

  return (
    <div className="card card-hover group">
      <div className="flex justify-between items-start mb-4">
        <span className="badge badge-primary">{formation.categorie}</span>
        <span className={`badge ${getNiveauColor(formation.niveau)}`}>
          {getNiveauLabel(formation.niveau)}
        </span>
      </div>

      <h3 className="text-lg font-semibold text-secondary-800 mb-2 group-hover:text-primary-600 transition-colors">
        {formation.titre}
      </h3>

      <p className="text-secondary-500 text-sm mb-4 line-clamp-2">
        {formation.description}
      </p>

      <div className="flex flex-wrap gap-4 text-sm text-secondary-500 mb-4">
        <span className="flex items-center gap-1">
          <FiClock className="text-primary-500" />
          {formation.duree_heures}h
        </span>
        <span className="flex items-center gap-1">
          <FiUsers className="text-primary-500" />
          {formation.places_disponibles} places
        </span>
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-secondary-100">
        <span className="text-xl font-bold text-primary-600">
          {formation.prix} €
        </span>
        <Link 
          to={`/formations/${formation.id}`}
          className="btn btn-primary btn-sm flex items-center gap-1"
        >
          Voir <FiArrowRight />
        </Link>
      </div>
    </div>
  );
};

export default FormationCard;
