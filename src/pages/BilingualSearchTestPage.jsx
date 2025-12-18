import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import {
  normalizeSearchQuery,
  expandSearchQuery,
  generateSearchAliases,
  bilingualSearchFilter,
} from '@/lib/bilingualSearchUtils';

const sampleProducts = [
  {
    id: 1,
    name: 'شامبو الزيتون',
    name_en: 'Olive Shampoo',
    brand: 'لوريال',
    category: 'hair_care',
    description: 'شامبو طبيعي للعناية بالشعر',
    description_en: 'Natural shampoo for hair care',
  },
  {
    id: 2,
    name: 'بلسم الشعر الفاخر',
    name_en: 'Luxury Hair Conditioner',
    brand: 'Loreal',
    category: 'hair_care',
    description: 'بلسم مرطب للشعر الجاف',
    description_en: 'Moisturizing conditioner for dry hair',
  },
  {
    id: 3,
    name: 'سيروم الوجه المتقدم',
    name_en: 'Advanced Face Serum',
    brand: 'ديفاج',
    category: 'skincare',
    description: 'سيروم مضاد للشيخوخة',
    description_en: 'Anti-aging facial serum',
  },
  {
    id: 4,
    name: 'ماسك الشوكولاتة',
    name_en: 'Chocolate Mask',
    brand: 'Divage',
    category: 'skincare',
    description: 'ماسك تنظيف عميق',
    description_en: 'Deep cleansing facial mask',
  },
  {
    id: 5,
    name: 'واقي الشمس SPF50',
    name_en: 'Sunscreen SPF50',
    brand: 'نيفيا',
    category: 'skincare',
    description: 'حماية من الأشعة فوق البنفسجية',
    description_en: 'UV protection sunscreen',
  },
  {
    id: 6,
    name: 'كريم الوجه المرطب',
    name_en: 'Moisturizing Face Cream',
    brand: 'Nivea',
    category: 'skincare',
    description: 'كريم مرطب يومي',
    description_en: 'Daily moisturizing cream',
  },
];

const testScenarios = [
  { query: 'شامبو', label: 'Arabic: Shampoo' },
  { query: 'shampoo', label: 'English: Shampoo' },
  { query: 'بلسم', label: 'Arabic: Conditioner' },
  { query: 'conditioner', label: 'English: Conditioner' },
  { query: 'سيروم', label: 'Arabic: Serum' },
  { query: 'serum', label: 'English: Serum' },
  { query: 'ماسك', label: 'Arabic: Mask' },
  { query: 'mask', label: 'English: Mask' },
  { query: 'لوريال', label: 'Arabic Brand: Loreal' },
  { query: 'Loreal', label: 'English Brand: Loreal' },
  { query: 'واقي الشمس', label: 'Arabic: Sunscreen' },
  { query: 'sunscreen', label: 'English: Sunscreen' },
  { query: 'عناية بالبشرة', label: 'Arabic: Skincare' },
  { query: 'skincare', label: 'English: Skincare' },
];

const BilingualSearchTestPage = () => {
  const [customQuery, setCustomQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [expandedTerms, setExpandedTerms] = useState([]);
  const [selectedTab, setSelectedTab] = useState('test-scenarios');

  const handleSearch = (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      setExpandedTerms([]);
      return;
    }

    const expanded = expandSearchQuery(query);
    const results = bilingualSearchFilter(sampleProducts, query);

    setSearchResults(results);
    setExpandedTerms(expanded);
  };

  const handleCustomSearch = (e) => {
    setCustomQuery(e.target.value);
  };

  const performCustomSearch = () => {
    handleSearch(customQuery);
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold text-pink-600 mb-4">اختبار البحث ثنائي اللغة</h1>
          <p className="text-gray-700 text-lg">
            Bilingual Search System Test
          </p>
        </motion.div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          <button
            onClick={() => setSelectedTab('test-scenarios')}
            className={`px-6 py-3 font-semibold transition-colors ${
              selectedTab === 'test-scenarios'
                ? 'text-pink-600 border-b-2 border-pink-600'
                : 'text-gray-600 hover:text-pink-600'
            }`}
          >
            Test Scenarios
          </button>
          <button
            onClick={() => setSelectedTab('custom-search')}
            className={`px-6 py-3 font-semibold transition-colors ${
              selectedTab === 'custom-search'
                ? 'text-pink-600 border-b-2 border-pink-600'
                : 'text-gray-600 hover:text-pink-600'
            }`}
          >
            Custom Search
          </button>
          <button
            onClick={() => setSelectedTab('sample-products')}
            className={`px-6 py-3 font-semibold transition-colors ${
              selectedTab === 'sample-products'
                ? 'text-pink-600 border-b-2 border-pink-600'
                : 'text-gray-600 hover:text-pink-600'
            }`}
          >
            Sample Products
          </button>
        </div>

        {/* Test Scenarios Tab */}
        {selectedTab === 'test-scenarios' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {testScenarios.map((scenario, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => handleSearch(scenario.query)}
                  className="p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-200 hover:border-pink-400 cursor-pointer transition-all hover:shadow-md"
                >
                  <p className="font-semibold text-gray-800">{scenario.label}</p>
                  <p className="text-pink-600 font-mono text-sm mt-2">"{scenario.query}"</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Custom Search Tab */}
        {selectedTab === 'custom-search' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex gap-2 mb-6">
              <input
                type="text"
                value={customQuery}
                onChange={handleCustomSearch}
                placeholder="أدخل كلمة بحث (عربي أو إنجليزي)..."
                className="flex-1 px-4 py-3 border border-pink-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
              <Button
                onClick={performCustomSearch}
                className="bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-90 text-white px-6"
              >
                Search
              </Button>
            </div>
          </motion.div>
        )}

        {/* Sample Products Tab */}
        {selectedTab === 'sample-products' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {sampleProducts.map((product) => (
              <div
                key={product.id}
                className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-pink-300 transition-colors"
              >
                <h3 className="font-bold text-lg text-gray-800">
                  {product.name} ({product.name_en})
                </h3>
                <p className="text-gray-600 text-sm mt-1">Brand: {product.brand}</p>
                <p className="text-gray-600 text-sm">Category: {product.category}</p>
                <p className="text-gray-500 text-xs mt-2">{product.description}</p>
              </div>
            ))}
          </motion.div>
        )}

        {/* Results Section */}
        {(searchResults.length > 0 || expandedTerms.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 pt-8 border-t border-gray-200"
          >
            {expandedTerms.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Expanded Search Terms</h2>
                <div className="flex flex-wrap gap-2">
                  {expandedTerms.map((term, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full font-mono text-sm"
                    >
                      {term}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Search Results ({searchResults.length})
              </h2>
              {searchResults.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {searchResults.map((product) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-gradient-to-br from-pink-50 to-purple-50 rounded-lg border-2 border-pink-300"
                    >
                      <h3 className="font-bold text-lg text-gray-800">
                        {product.name}
                      </h3>
                      <p className="text-pink-600 font-semibold">{product.name_en}</p>
                      <p className="text-gray-600 text-sm mt-2">Brand: {product.brand}</p>
                      <p className="text-gray-500 text-xs mt-1">{product.description_en}</p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600">No results found. (With fallback enabled, this shouldn't happen)</p>
              )}
            </div>
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default BilingualSearchTestPage;
