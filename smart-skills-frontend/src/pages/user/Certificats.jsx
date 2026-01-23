import { useState, useEffect } from 'react';
import { certificatsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { FiAward, FiDownload, FiCalendar, FiBook } from 'react-icons/fi';

const UserCertificats = () => {
  const [certificats, setCertificats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    loadCertificats();
  }, []);

  const loadCertificats = async () => {
    try {
      const response = await certificatsAPI.getMy();
      const result = response.data?.data;
      const data = result?.data || result || response.data || [];
      setCertificats(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement');
      setCertificats([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (certificat) => {
    setDownloadingId(certificat.id);
    try {
      const response = await certificatsAPI.download(certificat.id);

      // Créer un blob et télécharger
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `certificat-${certificat.numero_certificat}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Certificat téléchargé !');
    } catch (error) {
      toast.error('Erreur lors du téléchargement');
    } finally {
      setDownloadingId(null);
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
        <h1 className="text-2xl font-bold text-secondary-800">Mes certificats</h1>
        <p className="text-secondary-500">Téléchargez vos certificats de formation</p>
      </div>

      {certificats.length === 0 ? (
        <div className="card text-center py-12">
          <FiAward className="mx-auto text-secondary-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-secondary-700 mb-2">
            Aucun certificat
          </h3>
          <p className="text-secondary-500">
            Terminez une formation pour obtenir votre premier certificat
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificats.map(certificat => (
            <div key={certificat.id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-xl flex items-center justify-center">
                  <FiAward className="text-white" size={28} />
                </div>
                <span className="badge badge-success">Validé</span>
              </div>

              <h3 className="font-semibold text-secondary-800 mb-2">
                {certificat.inscription?.formation?.titre || 'Formation'}
              </h3>

              <div className="space-y-2 text-sm text-secondary-500 mb-4">
                <p className="flex items-center gap-2">
                  <FiBook /> N° {certificat.numero_certificat}
                </p>
                <p className="flex items-center gap-2">
                  <FiCalendar /> Délivré le {new Date(certificat.date_emission).toLocaleDateString('fr-FR')}
                </p>
              </div>

              <button
                onClick={() => handleDownload(certificat)}
                disabled={downloadingId === certificat.id}
                className="btn btn-primary w-full flex items-center justify-center gap-2"
              >
                {downloadingId === certificat.id ? (
                  <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></span>
                ) : (
                  <>
                    <FiDownload /> Télécharger PDF
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserCertificats;
