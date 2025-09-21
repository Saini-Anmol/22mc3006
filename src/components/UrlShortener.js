import React, { useState } from 'react';
import { Link2, Plus, Trash2, Copy, Clock, Hash } from 'lucide-react';

const UrlShortener = () => {
  const [forms, setForms] = useState([{ originalUrl: '', validityMinutes: '', preferredShortcode: '' }]);
  const [errors, setErrors] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const addForm = () => {
    if (forms.length < 5) {
      setForms([...forms, { originalUrl: '', validityMinutes: '', preferredShortcode: '' }]);
    }
  };

  const removeForm = (index) => {
    if (forms.length > 1) {
      setForms(forms.filter((_, i) => i !== index));
    }
  };

  const updateForm = (index, data) => {
    const newForms = [...forms];
    newForms[index] = data;
    setForms(newForms);
    
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const validateUrl = (url) => {
    if (!url.trim()) return 'URL is required';
    try {
      new URL(url);
      return null;
    } catch {
      return 'Invalid URL format';
    }
  };

  const validateValidityMinutes = (minutes) => {
    if (!minutes.trim()) return null;
    const num = parseInt(minutes, 10);
    if (isNaN(num) || num <= 0) return 'Must be a positive number';
    if (num > 525600) return 'Cannot exceed 1 year';
    return null;
  };

  const validateShortcode = (shortcode) => {
    if (!shortcode.trim()) return null;
    if (shortcode.length < 3) return 'Minimum 3 characters';
    if (shortcode.length > 10) return 'Maximum 10 characters';
    if (!/^[a-zA-Z0-9_-]+$/.test(shortcode)) return 'Only letters, numbers, - and _ allowed';
    return null;
  };

  const handleSubmit = async () => {
    setIsProcessing(true);
    setErrors([]);

    const allErrors = [];
    forms.forEach((form, index) => {
      const urlError = validateUrl(form.originalUrl);
      if (urlError) allErrors.push({ field: `url_${index}`, message: urlError });
      
      const validityError = validateValidityMinutes(form.validityMinutes);
      if (validityError) allErrors.push({ field: `validity_${index}`, message: validityError });
      
      const shortcodeError = validateShortcode(form.preferredShortcode);
      if (shortcodeError) allErrors.push({ field: `shortcode_${index}`, message: shortcodeError });
    });

    if (allErrors.length > 0) {
      setErrors(allErrors);
      setIsProcessing(false);
      return;
    }

    try {
      const newForms = [...forms];
      for (let i = 0; i < newForms.length; i++) {
        if (newForms[i].originalUrl.trim()) {
          await new Promise(resolve => setTimeout(resolve, 800));
          
          const shortCode = newForms[i].preferredShortcode || Math.random().toString(36).substring(2, 8);
          const createdAt = new Date();
          const expiresAt = new Date(createdAt.getTime() + (parseInt(newForms[i].validityMinutes) || 1440) * 60000);
          
          newForms[i].result = {
            id: Date.now().toString(),
            originalUrl: newForms[i].originalUrl,
            shortCode,
            shortUrl: `https://short.ly/${shortCode}`,
            createdAt,
            expiresAt,
            clickCount: 0,
            clicks: []
          };
        }
      }
      setForms(newForms);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const getFieldError = (field) => {
    return errors.find(error => error.field === field)?.message;
  };

  const canAddMore = forms.length < 5;
  const hasValidUrls = forms.some(form => form.originalUrl.trim());

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-full mb-4">
              <Link2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">URL Shortener</h1>
            <p className="text-lg text-gray-600">Shorten up to 5 URLs with custom options</p>
          </div>

          <div className="space-y-6 mb-8">
            {forms.map((form, index) => (
              <div key={index} className="card">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-600 font-semibold text-sm">{index + 1}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">URL #{index + 1}</h3>
                  </div>
                  {index > 0 && (
                    <button
                      onClick={() => removeForm(index)}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors duration-200"
                      disabled={isProcessing}
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Original URL *
                    </label>
                    <div className="relative">
                      <input
                        type="url"
                        value={form.originalUrl}
                        onChange={(e) => updateForm(index, { ...form, originalUrl: e.target.value })}
                        placeholder="https://example.com/very/long/url"
                        className={`input-field ${getFieldError(`url_${index}`) ? 'border-red-300 focus:ring-red-500' : ''}`}
                        disabled={isProcessing}
                      />
                      <Link2 className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
                    </div>
                    {getFieldError(`url_${index}`) && (
                      <p className="mt-1 text-sm text-red-600">{getFieldError(`url_${index}`)}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Clock className="inline w-4 h-4 mr-1" />
                        Validity Period (minutes)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="525600"
                        value={form.validityMinutes}
                        onChange={(e) => updateForm(index, { ...form, validityMinutes: e.target.value })}
                        placeholder="1440 (24 hours)"
                        className={`input-field ${getFieldError(`validity_${index}`) ? 'border-red-300 focus:ring-red-500' : ''}`}
                        disabled={isProcessing}
                      />
                      {getFieldError(`validity_${index}`) && (
                        <p className="mt-1 text-sm text-red-600">{getFieldError(`validity_${index}`)}</p>
                      )}
                      <p className="mt-1 text-xs text-gray-500">Default: 24 hours</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Hash className="inline w-4 h-4 mr-1" />
                        Preferred Shortcode
                      </label>
                      <input
                        type="text"
                        minLength={3}
                        maxLength={10}
                        value={form.preferredShortcode}
                        onChange={(e) => updateForm(index, { ...form, preferredShortcode: e.target.value })}
                        placeholder="mycode123"
                        className={`input-field ${getFieldError(`shortcode_${index}`) ? 'border-red-300 focus:ring-red-500' : ''}`}
                        disabled={isProcessing}
                      />
                      {getFieldError(`shortcode_${index}`) && (
                        <p className="mt-1 text-sm text-red-600">{getFieldError(`shortcode_${index}`)}</p>
                      )}
                      <p className="mt-1 text-xs text-gray-500">Letters, numbers, - and _ only</p>
                    </div>
                  </div>

                  {form.result && (
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm font-medium text-green-800 mb-1">Success!</p>
                      <p className="text-sm text-green-700 mb-2">Expires: {form.result.expiresAt.toLocaleString()}</p>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-mono bg-green-100 px-2 py-1 rounded text-green-800">
                          {form.result.shortUrl}
                        </span>
                        <button
                          onClick={() => navigator.clipboard.writeText(form.result.shortUrl)}
                          className="p-1 text-green-600 hover:text-green-700"
                        >
                          <Copy size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {canAddMore && (
              <button
                onClick={addForm}
                className="btn-secondary flex items-center space-x-2"
                disabled={isProcessing}
              >
                <Plus size={20} />
                <span>Add Another URL</span>
              </button>
            )}
            
            <button
              onClick={handleSubmit}
              disabled={!hasValidUrls || isProcessing}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Link2 size={20} />
                  <span>Shorten URLs</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card text-center">
              <div className="text-2xl font-bold text-primary-600">{forms.length}</div>
              <div className="text-sm text-gray-600">URLs</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-green-600">
                {forms.filter(f => f.result).length}
              </div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-orange-600">
                {forms.filter(f => f.originalUrl.trim() && !f.result).length}
              </div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UrlShortener;
