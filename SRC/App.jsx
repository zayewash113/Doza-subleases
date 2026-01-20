import React, { useState, useEffect } from 'react';
import { Search, Home, Plus, X, MapPin, Calendar, DollarSign, Users, Bed, Bath, MessageCircle, Send, LogIn, LogOut, Clock, Filter } from 'lucide-react';

export default function SubleaseApp() {
  const [view, setView] = useState('landing');
  const [listings, setListings] = useState([]);
  const [selectedListing, setSelectedListing] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    maxPrice: '',
    minBedrooms: '',
    duration: 'all'
  });

  const [authForm, setAuthForm] = useState({
    email: '',
    password: '',
    name: ''
  });

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    loadListings();
    loadCurrentUser();
  }, []);

  const loadCurrentUser = async () => {
    try {
      const stored = localStorage.getItem('current_user');
      if (stored) {
        setCurrentUser(JSON.parse(stored));
      }
    } catch (error) {
      console.log('No user logged in');
    }
  };

  const loadListings = async () => {
    try {
      const stored = localStorage.getItem('listings');
      if (stored) {
        setListings(JSON.parse(stored));
      }
    } catch (error) {
      console.log('No listings yet');
    }
  };

  const loadMessages = async (listingId) => {
    try {
      const chatKey = `chat_${listingId}_${currentUser.id}`;
      const stored = localStorage.getItem(chatKey);
      if (stored) {
        setMessages(JSON.parse(stored));
      } else {
        setMessages([]);
      }
    } catch (error) {
      setMessages([]);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !currentUser) return;

    const message = {
      id: Date.now().toString(),
      sender: currentUser.id,
      senderName: currentUser.name,
      text: newMessage,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, message];
    setMessages(updatedMessages);

    try {
      const chatKey = `chat_${selectedListing.id}_${currentUser.id}`;
      localStorage.setItem(chatKey, JSON.stringify(updatedMessages));
      setNewMessage('');
    } catch (error) {
      alert('Error sending message');
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    
    if (authMode === 'signup') {
      const newUser = {
        id: Date.now().toString(),
        email: authForm.email,
        name: authForm.name,
        createdAt: new Date().toISOString()
      };
      
      try {
        localStorage.setItem('current_user', JSON.stringify(newUser));
        setCurrentUser(newUser);
        setShowAuth(false);
        setAuthForm({ email: '', password: '', name: '' });
      } catch (error) {
        alert('Error creating account');
      }
    } else {
      const user = {
        id: Date.now().toString(),
        email: authForm.email,
        name: authForm.email.split('@')[0]
      };
      
      try {
        localStorage.setItem('current_user', JSON.stringify(user));
        setCurrentUser(user);
        setShowAuth(false);
        setAuthForm({ email: '', password: '', name: '' });
      } catch (error) {
        alert('Error logging in');
      }
    }
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem('current_user');
      setCurrentUser(null);
      setShowChat(false);
      setMessages([]);
    } catch (error) {
      console.log('Error logging out');
    }
  };

  const [formData, setFormData] = useState({
    title: '',
    address: '',
    city: '',
    state: '',
    college: '',
    rent: '',
    bedrooms: '',
    bathrooms: '',
    startDate: '',
    endDate: '',
    description: '',
    amenities: '',
    imageUrl: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      setShowAuth(true);
      return;
    }

    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const months = Math.round((end - start) / (1000 * 60 * 60 * 24 * 30));
    
    let duration = 'short';
    if (months >= 8) duration = 'year';
    else if (months >= 4) duration = 'semester';

    const newListing = {
      ...formData,
      id: Date.now().toString(),
      duration,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      createdAt: new Date().toISOString()
    };
    
    try {
      const updatedListings = [...listings, newListing];
      localStorage.setItem('listings', JSON.stringify(updatedListings));
      setListings(updatedListings);
      setFormData({
        title: '',
        address: '',
        city: '',
        state: '',
        college: '',
        rent: '',
        bedrooms: '',
        bathrooms: '',
        startDate: '',
        endDate: '',
        description: '',
        amenities: '',
        imageUrl: ''
      });
      setView('browse');
    } catch (error) {
      alert('Error saving listing');
    }
  };

  const handleContactClick = () => {
    if (!currentUser) {
      setShowAuth(true);
      setAuthMode('login');
    } else {
      setShowChat(!showChat);
      if (!showChat) {
        loadMessages(selectedListing.id);
      }
    }
  };

  const filteredListings = listings.filter(listing => {
    const matchesSearch = !searchTerm || 
      listing.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.college.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.state.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPrice = !filters.maxPrice || parseFloat(listing.rent) <= parseFloat(filters.maxPrice);
    const matchesBedrooms = !filters.minBedrooms || parseFloat(listing.bedrooms) >= parseFloat(filters.minBedrooms);
    const matchesDuration = filters.duration === 'all' || listing.duration === filters.duration;
    
    return matchesSearch && matchesPrice && matchesBedrooms && matchesDuration;
  });

  const dozaGreen = '#a0c249';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100" style={{ fontFamily: 'Montserrat, sans-serif' }}>
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20 backdrop-blur-lg bg-opacity-90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="text-3xl font-black tracking-tight" style={{ color: dozaGreen }}>
                  DOZA
                </div>
                <div className="text-xl font-bold text-gray-400">SUBLEASES</div>
              </div>
            </div>
            {currentUser ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: dozaGreen }}>
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-semibold text-gray-700">{currentUser.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-all text-sm font-semibold"
                >
                  <LogOut size={16} />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setShowAuth(true);
                  setAuthMode('login');
                }}
                className="flex items-center gap-2 px-6 py-2.5 text-white rounded-full hover:opacity-90 transition-all font-semibold shadow-lg"
                style={{ backgroundColor: dozaGreen }}
              >
                <LogIn size={18} />
                Login
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white border-b border-gray-200 sticky top-20 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1">
            <button
              onClick={() => setView('landing')}
              className={`flex-1 py-4 px-6 font-semibold transition-all relative ${
                view === 'landing' ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Home size={20} />
                <span>Home</span>
              </div>
              {view === 'landing' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 rounded-t-full" style={{ backgroundColor: dozaGreen }} />
              )}
            </button>
            <button
              onClick={() => setView('browse')}
              className={`flex-1 py-4 px-6 font-semibold transition-all relative ${
                view === 'browse' ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Search size={20} />
                <span>Browse</span>
              </div>
              {view === 'browse' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 rounded-t-full" style={{ backgroundColor: dozaGreen }} />
              )}
            </button>
            <button
              onClick={() => {
                if (!currentUser) {
                  setShowAuth(true);
                  setAuthMode('signup');
                } else {
                  setView('post');
                }
              }}
              className={`flex-1 py-4 px-6 font-semibold transition-all relative ${
                view === 'post' ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Plus size={20} />
                <span>Post</span>
              </div>
              {view === 'post' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 rounded-t-full" style={{ backgroundColor: dozaGreen }} />
              )}
            </button>
          </div>
        </div>
      </div>

      {showAuth && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20" style={{ backgroundColor: dozaGreen }} />
            <div className="relative">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-gray-900">
                  {authMode === 'login' ? 'Welcome Back' : 'Get Started'}
                </h2>
                <button onClick={() => setShowAuth(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <X size={28} />
                </button>
              </div>
              
              <p className="text-gray-600 mb-8">
                {authMode === 'login' 
                  ? 'Log in to connect with subleasors' 
                  : 'Join thousands of students finding housing'}
              </p>

              <div className="space-y-4">
                {authMode === 'signup' && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                    <input
                      type="text"
                      value={authForm.name}
                      onChange={(e) => setAuthForm({...authForm, name: e.target.value})}
                      placeholder="Jamie Smith"
                      className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all text-gray-900"
                    />
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={authForm.email}
                    onChange={(e) => setAuthForm({...authForm, email: e.target.value})}
                    placeholder="you@college.edu"
                    className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all text-gray-900"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
                  <input
                    type="password"
                    value={authForm.password}
                    onChange={(e) => setAuthForm({...authForm, password: e.target.value})}
                    placeholder="••••••••"
                    className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all text-gray-900"
                  />
                </div>

                <button
                  onClick={handleAuth}
                  className="w-full text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg text-lg mt-6"
                  style={{ backgroundColor: dozaGreen }}
                >
                  {authMode === 'login' ? 'Log In' : 'Create Account'}
                </button>

                <p className="text-center text-sm text-gray-600 mt-4">
                  {authMode === 'login' ? "Don't have an account? " : "Already have an account? "}
                  <button
                    onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                    className="font-bold hover:underline"
                    style={{ color: dozaGreen }}
                  >
                    {authMode === 'login' ? 'Sign up' : 'Log in'}
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {view === 'landing' && (
        <div>
          <div className="py-24 text-center relative overflow-hidden" style={{ backgroundColor: dozaGreen }}>
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0" style={{ 
                backgroundImage: 'url(https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80)',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }} />
            </div>
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h1 className="text-6xl font-black text-white mb-6 drop-shadow-lg">
                Find Your Perfect Sublease
              </h1>
              <p className="text-2xl text-white mb-10 max-w-3xl mx-auto drop-shadow">
                Connect with students nationwide. Post your sublease or find housing for summer, semester, or full year—all in one place.
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <button
                  onClick={() => setView('browse')}
                  className="px-10 py-4 bg-white text-gray-900 rounded-2xl font-bold text-lg hover:bg-gray-100 transition-all shadow-xl"
                >
                  Browse Subleases
                </button>
                <button
                  onClick={() => {
                    if (!currentUser) {
                      setShowAuth(true);
                      setAuthMode('signup');
                    } else {
                      setView('post');
                    }
                  }}
                  className="px-10 py-4 bg-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-gray-800 transition-all shadow-xl"
                >
                  Post Your Sublease
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 mb-20 relative z-20">
              <div className="rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&q=80"
                  alt="Students in apartment"
                  className="w-full h-96 object-cover"
                />
              </div>
            </div>
          </div>

          <div className="py-20" style={{ backgroundColor: dozaGreen }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-5xl font-bold text-center text-white mb-4">How It Works</h2>
              <p className="text-center text-white text-xl mb-16 opacity-90">Simple, transparent, and built for students</p>
              
              <div className="grid md:grid-cols-3 gap-12">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 bg-white bg-opacity-20 backdrop-blur">
                    <Search size={40} className="text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">1. Search & Filter</h3>
                  <p className="text-white leading-relaxed opacity-90">
                    Browse subleases by city, college, price, and duration. Find exactly what you need with our smart filters.
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 bg-white bg-opacity-20 backdrop-blur">
                    <MessageCircle size={40} className="text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">2. Connect & Chat</h3>
                  <p className="text-white leading-relaxed opacity-90">
                    Create a free account and message subleasors directly through our secure in-app chat. No sharing personal info until you're ready.
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 bg-white bg-opacity-20 backdrop-blur">
                    <Home size={40} className="text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">3. Move In</h3>
                  <p className="text-white leading-relaxed opacity-90">
                    Finalize the details, sign your sublease agreement, and move into your new place. It's that simple!
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">Why Choose Doza Subleases?</h2>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl p-8 shadow-sm border-2 border-gray-100 hover:shadow-lg transition-all">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: dozaGreen }}>
                      <Users size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">Student-to-Student</h3>
                      <p className="text-gray-600">Connect directly with other students. No middlemen, no fees, just honest listings from your peers.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-8 shadow-sm border-2 border-gray-100 hover:shadow-lg transition-all">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: dozaGreen }}>
                      <Calendar size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">Flexible Duration</h3>
                      <p className="text-gray-600">Short-term summer sublets, semester leases, or full year—filter by exactly what you need.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-8 shadow-sm border-2 border-gray-100 hover:shadow-lg transition-all">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: dozaGreen }}>
                      <MapPin size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">Nationwide Coverage</h3>
                      <p className="text-gray-600">Find subleases near any college or university across the country. From big state schools to small liberal arts colleges.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-8 shadow-sm border-2 border-gray-100 hover:shadow-lg transition-all">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: dozaGreen }}>
                      <MessageCircle size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">Secure Messaging</h3>
                      <p className="text-gray-600">Chat safely within the platform. Keep your conversations organized and your contact info private until you're ready.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="py-20 text-center" style={{ backgroundColor: dozaGreen }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-5xl font-bold text-white mb-6">Ready to Get Started?</h2>
              <p className="text-2xl text-white mb-10 max-w-2xl mx-auto opacity-90">
                Join thousands of students finding and posting subleases across the country.
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <button
                  onClick={() => {
                    setShowAuth(true);
                    setAuthMode('signup');
                  }}
                  className="px-12 py-5 bg-white text-gray-900 rounded-2xl font-bold text-lg hover:bg-gray-100 transition-all shadow-xl"
                >
                  Create Free Account
                </button>
                <button
                  onClick={() => setView('browse')}
                  className="px-12 py-5 bg-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-gray-800 transition-all shadow-xl"
                >
                  Explore Listings
                </button>
              </div>
            </div>
          </div>

          <div className="py-12 text-center text-gray-600 border-t border-gray-200 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <p className="mb-2 font-semibold">© 2026 Doza Housing. All rights reserved.</p>
              <p className="text-sm">Making student housing simple, transparent, and accessible.</p>
            </div>
          </div>
        </div>
      )}

{view === 'browse' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <div className="relative mb-4">
              <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400" size={22} />
              <input
                type="text"
                placeholder="Search by city, college, or state..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-14 pr-5 py-4 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all shadow-sm text-lg"
              />
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-xl hover:border-gray-400 transition-all font-semibold"
              >
                <Filter size={18} />
                Filters
              </button>
              
              {showFilters && (
                <div className="flex-1 flex gap-3">
                  <input
                    type="number"
                    placeholder="Max rent"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({...filters, maxPrice: e.target.value})}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:border-transparent transition-all"
                  />
                  <input
                    type="number"
                    placeholder="Beds"
                    value={filters.minBedrooms}
                    onChange={(e) => setFilters({...filters, minBedrooms: e.target.value})}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:border-transparent transition-all"
                  />
                  <select
                    value={filters.duration}
                    onChange={(e) => setFilters({...filters, duration: e.target.value})}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:border-transparent transition-all"
                  >
                    <option value="all">All Durations</option>
                    <option value="short">Short-term</option>
                    <option value="semester">Semester</option>
                    <option value="year">Full Year</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {filteredListings.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl shadow-sm">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{ backgroundColor: dozaGreen + '20' }}>
                <Home size={40} style={{ color: dozaGreen }} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No subleases found</h3>
              <p className="text-gray-600">Try different filters or post the first listing!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredListings.map(listing => (
                <div
                  key={listing.id}
                  onClick={() => {
                    setSelectedListing(listing);
                    setView('detail');
                    setShowChat(false);
                  }}
                  className="bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all cursor-pointer overflow-hidden group border border-gray-200 hover:border-transparent"
                >
                  <div className="relative overflow-hidden bg-gray-200 h-56">
                    {listing.imageUrl
? (
                      <img 
                        src={listing.imageUrl} 
                        alt={listing.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: dozaGreen + '20' }}>
                        <Home size={48} style={{ color: dozaGreen }} />
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <span className="px-3 py-1.5 rounded-full text-xs font-bold text-white backdrop-blur-md" style={{ backgroundColor: dozaGreen + 'dd' }}>
                        {listing.duration === 'short' && 'Short-term'}
                        {listing.duration === 'semester' && 'Semester'}
                        {listing.duration === 'year' && 'Full Year'}
                      </span>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-1">{listing.title}</h3>
                    <div className="space-y-2.5 mb-4">
                      <div className="flex items-center gap-2 text-gray-600 text-sm">
                        <MapPin size={16} style={{ color: dozaGreen }} />
                        <span className="line-clamp-1">{listing.city}, {listing.state}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 text-sm">
                        <Home size={16} style={{ color: dozaGreen }} />
                        <span className="line-clamp-1">{listing.college}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-baseline gap-1">
                        <DollarSign size={20} className="text-gray-900" />
                        <span className="text-2xl font-bold text-gray-900">{listing.rent}</span>
                        <span className="text-sm text-gray-600">/mo</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                        <div className="flex items-center gap-1">
                          <Bed size={16} />
                          <span>{listing.bedrooms}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Bath size={16} />
                          <span>{listing.bathrooms}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
<div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">City</label>
              <input
                type="text"
                required
                value={formData.city}
                onChange={(e) => setFormData({...formData, city: e.target.value})}
                placeholder="Ann Arbor"
                className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">State</label>
              <input
                type="text"
                required
                value={formData.state}
                onChange={(e) => setFormData({...formData, state: e.target.value})}
                placeholder="MI"
                className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">College/University</label>
            <input
              type="text"
              required
              value={formData.college}
              onChange={(e) => setFormData({...formData, college: e.target.value})}
              placeholder="University of Michigan"
              className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Address</label>
            <input
              type="text"
              required
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              placeholder="123 College Ave"
              className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Rent ($)</label>
              <input
                type="number"
                required
                value={formData.rent}
                onChange={(e) => setFormData({...formData, rent: e.target.value})}
                placeholder="800"
                className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Bedrooms</label>
              <input
                type="number"
                required
                value={formData.bedrooms}
                onChange={(e) => setFormData({...formData, bedrooms: e.target.value})}
                placeholder="2"
                className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Bathrooms</label>
              <input
                type="number"
                step="0.5"
                required
                value={formData.bathrooms}
                onChange={(e) => setFormData({...formData, bathrooms: e.target.value})}
                placeholder="1"
                className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">End Date</label>
              <input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Tell students what makes your place special"
              rows="5"
              className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Amenities</label>
            <input
              type="text"
              value={formData.amenities}
              onChange={(e) => setFormData({...formData, amenities: e.target.value})}
              placeholder="Parking, Laundry, WiFi, Gym"
              className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Photo URL (optional)</label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
              placeholder="https://example.com/photo.jpg"
              className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all"
            />
          </div>

          <button
            onClick={handleSubmit}
            className="w-full text-white py-4 rounded-2xl font-bold text-lg hover:opacity-90 transition-all shadow-lg mt-8"
            style={{ backgroundColor: dozaGreen }}
          >
            Post My Sublease
          </button>
        </div>
      </div>
    </div>
  )}
{view === 'detail' && selectedListing && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button
            onClick={() => {
              setView('browse');
              setShowChat(false);
            }}
            className="mb-6 flex items-center gap-2 font-semibold hover:opacity-70 transition-all"
            style={{ color: dozaGreen }}
          >
            <X size={20} />
            Back to listings
          </button>
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-lg overflow-hidden">
          <div className="relative h-96 bg-gray-200">
            {selectedListing.imageUrl ? (
              <img 
                src={selectedListing.imageUrl} 
                alt={selectedListing.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: dozaGreen + '20' }}>
                <Home size={64} style={{ color: dozaGreen }} />
              </div>
            )}
          </div>
          
          <div className="p-8">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">{selectedListing.title}</h2>
            
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="flex items-start gap-3">
                <MapPin size={24} style={{ color: dozaGreen }} className="mt-1" />
                <div>
                  <p className="font-bold text-gray-900">{selectedListing.address}</p>
                  <p className="text-gray-600">{selectedListing.city}, {selectedListing.state}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Home size={24} style={{ color: dozaGreen }} className="mt-1" />
                <p className="font-bold text-gray-900">{selectedListing.college}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6 mb-8 p-6 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200">
              <div className="text-center">
                <DollarSign className="mx-auto mb-2" size={32} style={{ color: dozaGreen }} />
                <p className="text-4xl font-bold text-gray-900">${selectedListing.rent}</p>
                <p className="text-sm text-gray-600 font-semibold mt-1">per month</p>
              </div>
              <div className="text-center">
                <Bed className="mx-auto text-gray-600 mb-2" size={32} />
                <p className="text-4xl font-bold text-gray-900">{selectedListing.bedrooms}</p>
                <p className="text-sm text-gray-600 font-semibold mt-1">bedrooms</p>
              </div>
              <div className="text-center">
                <Bath className="mx-auto text-gray-600 mb-2" size={32} />
                <p className="text-4xl font-bold text-gray-900">{selectedListing.bathrooms}</p>
                <p className="text-sm text-gray-600 font-semibold mt-1">bathrooms</p>
              </div>
            </div>

            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <Calendar size={24} style={{ color: dozaGreen }} />
                <h3 className="text-xl font-bold text-gray-900">Availability</h3>
              </div>
              <p className="text-gray-700 ml-9 mb-3 text-lg">
                {new Date(selectedListing.startDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} - {new Date(selectedListing.endDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
              <div className="ml-9">
                <span className="inline-block px-4 py-2 rounded-full text-sm font-bold text-white" style={{ backgroundColor: dozaGreen }}>
                  {selectedListing.duration === 'short' && 'Short-term'}
                  {selectedListing.duration === 'semester' && 'Semester'}
                  {selectedListing.duration === 'year' && 'Full Year'}
                </span>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">About This Place</h3>
              <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-line">{selectedListing.description}</p>
            </div>

            {selectedListing.amenities && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Amenities</h3>
                <div className="flex flex-wrap gap-3">
                  {selectedListing.amenities.split(',').map((amenity, index) => (
                    <span key={index} className="px-4 py-2 rounded-full text-sm font-bold border-2" style={{ borderColor: dozaGreen, color: dozaGreen }}>
                      {amenity.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl shadow-lg p-6 sticky top-24">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Contact</h3>
            <div className="flex items-center gap-3 mb-6 p-4 bg-gray-50 rounded-2xl">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: dozaGreen }}>
                {selectedListing.userName.charAt(0).toUpperCase()}
              </div>
              <p className="font-bold text-gray-900 text-lg">{selectedListing.userName}</p>
            </div>

            {!currentUser ? (
              <button
                onClick={handleContactClick}
                className="w-full text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg"
                style={{ backgroundColor: dozaGreen }}
              >
                <MessageCircle size={22} />
                Login to Message
              </button>
            ) : (
              <>
                <button
                  onClick={handleContactClick}
                  className="w-full text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg"
                  style={{ backgroundColor: dozaGreen }}
                >
                  <MessageCircle size={22} />
                  {showChat ? 'Close Chat' : 'Start Chat'}
                </button>

                {showChat && (
                  <div className="mt-6 border-t-2 border-gray-100 pt-6">
                    <div className="h-80 overflow-y-auto mb-4 space-y-3 p-4 bg-gray-50 rounded-2xl">
                      {messages.length === 0 ? (
                        <div className="text-center py-12">
                          <MessageCircle size={48} className="mx-auto mb-3" style={{ color: dozaGreen }} />
                          <p className="text-gray-500 font-semibold">Say hi!</p>
                        </div>
                      ) : (
                        messages.map(msg => (
                          <div
                            key={msg.id}
                            className={`p-4 rounded-2xl ${
                              msg.sender === currentUser.id ? 'ml-8 text-white' : 'mr-8 bg-white shadow-sm'
                            }`}
                            style={msg.sender === currentUser.id ? { backgroundColor: dozaGreen } : {}}
                          >
                            <p className="text-xs font-bold mb-2 opacity-75">
                              {msg.sender === currentUser.id ? 'You' : msg.senderName}
                            </p>
                            <p className="font-semibold">{msg.text}</p>
                            <p className="text-xs mt-2 opacity-60">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:border-transparent transition-all"
                      />
                      <button
                        onClick={sendMessage}
                        className="text-white p-3 rounded-2xl hover:opacity-90 transition-all shadow-md"
                        style={{ backgroundColor: dozaGreen }}
                      >
                        <Send size={22} />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )}
</div>