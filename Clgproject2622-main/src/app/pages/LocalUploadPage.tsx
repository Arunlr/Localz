import { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Upload, X, CheckCircle, Camera, MapPin } from 'lucide-react';
import { toast } from 'sonner';

const mockTaskDetails: Record<string, any> = {
  '1': {
    id: 1,
    placeName: 'XYZ Hotel',
    address: '456 Indiranagar, Bangalore',
    placeType: 'Hotel',
  },
  '2': {
    id: 2,
    placeName: 'Green Valley Apartments',
    address: '789 HSR Layout, Bangalore',
    placeType: 'Apartment/Flat',
  },
  '3': {
    id: 3,
    placeName: 'Tech Institute',
    address: '321 Whitefield, Bangalore',
    placeType: 'School/College',
  },
};

const checklistItems = [
  'Safety & Security (CCTV, guards, locks)',
  'Cleanliness (rooms, bathrooms, common areas)',
  'Amenities (WiFi, hot water, furniture)',
  'Nearby Facilities (shops, transport, restaurants)',
  'Overall Condition (maintenance, repairs needed)',
  'Match with advertised photos',
];

export function LocalUploadPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const task = mockTaskDetails[taskId || '1'];

  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const toggleChecklistItem = (item: string) => {
    setChecklist(prev => ({
      ...prev,
      [item]: !prev[item],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      toast.success('Verification submitted! Credits will be added within 24 hours.');
      navigate('/local/tasks');
    }, 1000);
  };

  if (!task) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center bg-white/5 border border-white/10 rounded-3xl p-8">
            <h2 className="text-2xl font-bold text-white mb-4">Task Not Found</h2>
            <button
              onClick={() => navigate('/local/tasks')}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold"
            >
              Back to Tasks
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100">
      <Navbar />

      <div className="flex-1 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-6">
            <h1 className="text-2xl font-bold text-white mb-2">{task.placeName}</h1>
            <div className="flex items-center text-slate-300 mb-3">
              <MapPin className="w-4 h-4 mr-2 text-indigo-400" />
              {task.address}
            </div>
            <span className="inline-block bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-sm px-3 py-1 rounded-full">
              {task.placeType}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
              <h2 className="font-bold text-xl text-white mb-2 flex items-center">
                <Camera className="w-5 h-5 mr-2 text-indigo-400" />
                Upload Photos
              </h2>
              <p className="text-sm text-slate-300 mb-4">
                Upload at least 5 clear photos showing different aspects of the location
              </p>

              <label className="block">
                <div className="border-2 border-dashed border-white/20 rounded-2xl p-8 text-center hover:border-indigo-400 transition-colors cursor-pointer bg-white/5">
                  <Upload className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
                  <p className="text-slate-200 mb-1">Click to upload or drag and drop</p>
                  <p className="text-sm text-slate-400">JPG, PNG (max 10MB each)</p>
                </div>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {uploadedFiles.length > 0 && (
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="relative group">
                      <div className="aspect-square rounded-xl bg-slate-900 overflow-hidden border border-white/10">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <p className="text-xs text-slate-300 mt-1 truncate">{file.name}</p>
                    </div>
                  ))}
                </div>
              )}

              {uploadedFiles.length > 0 && (
                <div className="mt-4 text-sm text-slate-300">
                  {uploadedFiles.length} photo{uploadedFiles.length !== 1 ? 's' : ''} uploaded
                  {uploadedFiles.length < 5 && ' (minimum 5 required)'}
                </div>
              )}
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
              <h2 className="font-bold text-xl text-white mb-2 flex items-center">
                <CheckCircle className="w-5 h-5 mr-2 text-emerald-400" />
                Verification Checklist
              </h2>
              <p className="text-sm text-slate-300 mb-4">
                Check off what you verified at the location
              </p>

              <div className="space-y-3">
                {checklistItems.map(item => (
                  <label
                    key={item}
                    className="flex items-center p-3 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:bg-white/10 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={checklist[item] || false}
                      onChange={() => toggleChecklistItem(item)}
                      className="w-5 h-5 accent-indigo-500 rounded"
                    />
                    <span className="ml-3 text-slate-200">{item}</span>
                    {checklist[item] && (
                      <CheckCircle className="w-5 h-5 text-emerald-400 ml-auto" />
                    )}
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
              <h2 className="font-bold text-xl text-white mb-2">Additional Notes</h2>
              <p className="text-sm text-slate-300 mb-4">
                Share any important observations or concerns
              </p>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="E.g., The WiFi speed was slower than advertised..."
                rows={5}
                className="w-full px-4 py-3 bg-white/10 border border-white/15 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="bg-amber-500/15 border border-amber-400/30 rounded-2xl p-4">
              <h3 className="font-semibold text-amber-200 mb-2">Verification Guidelines</h3>
              <ul className="text-sm text-amber-100/80 space-y-1 list-disc list-inside">
                <li>Take clear, well-lit photos from multiple angles</li>
                <li>Be honest and objective in your observations</li>
                <li>Do not share personal information or contact details</li>
                <li>Respect privacy - avoid photographing people without permission</li>
              </ul>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/local/tasks')}
                className="flex-1 bg-white/10 hover:bg-white/15 border border-white/15 text-white py-3.5 rounded-xl font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || uploadedFiles.length < 5}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white py-3.5 rounded-xl font-semibold transition-all"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Verification'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
}
