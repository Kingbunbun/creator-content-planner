import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Calendar, Edit2, Check, Lock, LogOut, Download, Upload, AlertTriangle, Palette, ExternalLink, Sparkles, X, FileText, TrendingUp } from 'lucide-react';

export default function VideoPlanner() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPasscode, setHasPasscode] = useState(false);
  const [username, setUsername] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [error, setError] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [bgColor, setBgColor] = useState('purple');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const fileInputRef = useRef(null);

  const colorOptions = [
    { name: 'Purple', value: 'purple', gradient: 'from-gray-900 via-purple-900 to-gray-900' },
    { name: 'Blue', value: 'blue', gradient: 'from-gray-900 via-blue-900 to-gray-900' },
    { name: 'Pink', value: 'pink', gradient: 'from-gray-900 via-pink-900 to-gray-900' },
    { name: 'Green', value: 'green', gradient: 'from-gray-900 via-green-900 to-gray-900' },
    { name: 'Red', value: 'red', gradient: 'from-gray-900 via-red-900 to-gray-900' },
    { name: 'Orange', value: 'orange', gradient: 'from-gray-900 via-orange-900 to-gray-900' },
    { name: 'Teal', value: 'teal', gradient: 'from-gray-900 via-teal-900 to-gray-900' },
    { name: 'Indigo', value: 'indigo', gradient: 'from-gray-900 via-indigo-900 to-gray-900' }
  ];
  
  const [videos, setVideos] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    platform: 'YouTube',
    status: 'Idea',
    scheduledDate: '',
    notes: '',
    videoUrl: '',
    thumbnailIdeas: [],
    script: '',
    scriptAnalysis: null
  });
  const [generatingThumbnails, setGeneratingThumbnails] = useState(false);
  const [showThumbnailGen, setShowThumbnailGen] = useState(false);
  const [thumbnailPrompt, setThumbnailPrompt] = useState('');
  const [analyzingScript, setAnalyzingScript] = useState(false);
  const [showScriptAnalysis, setShowScriptAnalysis] = useState(false);

  const platforms = ['YouTube', 'TikTok', 'Instagram', 'Twitter/X', 'Other'];
  const statuses = ['Idea', 'Scripting', 'Filming', 'Editing', 'Streaming', 'Published'];
  
  const statusColors = {
    'Idea': 'bg-gray-100 text-gray-700',
    'Scripting': 'bg-blue-100 text-blue-700',
    'Filming': 'bg-purple-100 text-purple-700',
    'Editing': 'bg-yellow-100 text-yellow-700',
    'Streaming': 'bg-red-100 text-red-700',
    'Published': 'bg-green-100 text-green-700'
  };

  const platformColors = {
    'YouTube': 'bg-red-500',
    'TikTok': 'bg-black',
    'Instagram': 'bg-pink-500',
    'Twitter/X': 'bg-blue-400',
    'Other': 'bg-gray-500'
  };

  useEffect(() => {
    checkPasscode();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadVideos();
      loadBgColor();
    }
  }, [isAuthenticated]);

  const checkPasscode = async () => {
    try {
      const result = await window.storage.get('video_planner_passcode', false);
      setHasPasscode(!!result);
      if (result) {
        try {
          const usernameResult = await window.storage.get('video_planner_username', false);
          if (usernameResult) {
            setUsername(usernameResult.value);
          }
        } catch (err) {
          // Username doesn't exist, that's okay
        }
      }
    } catch (err) {
      // Key doesn't exist yet, that's okay
      setHasPasscode(false);
    }
    setIsLoading(false);
  };

  const loadVideos = async () => {
    try {
      const result = await window.storage.get('video_planner_data', false);
      if (result) {
        setVideos(JSON.parse(result.value));
      }
    } catch (err) {
      // No saved videos yet or key doesn't exist, that's okay
      setVideos([]);
    }
  };

  const loadBgColor = async () => {
    try {
      const result = await window.storage.get('video_planner_bgcolor', false);
      if (result) {
        setBgColor(result.value);
      }
    } catch (err) {
      // No saved color yet or key doesn't exist, use default
      setBgColor('purple');
    }
  };

  const saveBgColor = async (color) => {
    try {
      await window.storage.set('video_planner_bgcolor', color, false);
      setBgColor(color);
    } catch (err) {
      console.error('Failed to save background color:', err);
    }
  };

  const saveVideos = async (videosData) => {
    try {
      await window.storage.set('video_planner_data', JSON.stringify(videosData), false);
    } catch (err) {
      console.error('Failed to save videos:', err);
    }
  };

  const handleSetupPasscode = async () => {
    if (!usernameInput.trim()) {
      setError('Username is required');
      return;
    }
    if (passcodeInput.length < 4) {
      setError('Passcode must be at least 4 characters');
      return;
    }
    if (passcodeInput !== confirmPasscode) {
      setError('Passcodes do not match');
      return;
    }
    try {
      const passcodeResult = await window.storage.set('video_planner_passcode', passcodeInput, false);
      const usernameResult = await window.storage.set('video_planner_username', usernameInput, false);
      if (passcodeResult && usernameResult) {
        setHasPasscode(true);
        setUsername(usernameInput);
        setIsAuthenticated(true);
        setError('');
      } else {
        setError('Failed to save account information. Please try again.');
      }
    } catch (err) {
      setError('Failed to save account information: ' + err.message);
    }
  };

  const handleLogin = async () => {
    try {
      const result = await window.storage.get('video_planner_passcode', false);
      if (result && result.value === passcodeInput) {
        setIsAuthenticated(true);
        setError('');
      } else {
        setError('Incorrect passcode');
      }
    } catch (err) {
      setError('Incorrect passcode');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPasscodeInput('');
    setConfirmPasscode('');
  };

  const handleSubmit = () => {
    if (!formData.title) return;
    let updatedVideos;
    if (editingId) {
      updatedVideos = videos.map(v => v.id === editingId ? { ...formData, id: editingId } : v);
      setEditingId(null);
    } else {
      updatedVideos = [...videos, { ...formData, id: Date.now() }];
    }
    setVideos(updatedVideos);
    saveVideos(updatedVideos);
    setFormData({ title: '', platform: 'YouTube', status: 'Idea', scheduledDate: '', notes: '', videoUrl: '' });
    setShowForm(false);
  };

  const handleEdit = (video) => {
    setFormData(video);
    setEditingId(video.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    const updatedVideos = videos.filter(v => v.id !== id);
    setVideos(updatedVideos);
    saveVideos(updatedVideos);
  };

  const handleCancel = () => {
    setFormData({ title: '', platform: 'YouTube', status: 'Idea', scheduledDate: '', notes: '', videoUrl: '', thumbnailIdeas: [], script: '', scriptAnalysis: null });
    setEditingId(null);
    setShowForm(false);
    setShowThumbnailGen(false);
    setThumbnailPrompt('');
    setShowScriptAnalysis(false);
  };

  const generateThumbnailIdeas = async () => {
    if (!formData.title) {
      alert('Please enter a video title first!');
      return;
    }

    setGeneratingThumbnails(true);
    setShowThumbnailGen(true);

    try {
      const additionalContext = thumbnailPrompt ? `\n\nAdditional context from creator: ${thumbnailPrompt}` : '';
      
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `Generate 5 creative and eye-catching thumbnail ideas for a ${formData.platform} video titled "${formData.title}".${additionalContext}

For each thumbnail idea, provide:
1. A catchy text overlay (3-5 words max)
2. Visual concept description
3. Color scheme suggestion
4. Emotion/vibe to convey

Format your response as a JSON array with this structure:
[
  {
    "text": "text overlay",
    "visual": "visual description",
    "colors": "color scheme",
    "vibe": "emotion/feeling"
  }
]

Respond ONLY with the JSON array, no other text.`
            }
          ],
        })
      });

      const data = await response.json();
      const responseText = data.content[0].text.trim();
      
      // Remove markdown code blocks if present
      const cleanedText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const ideas = JSON.parse(cleanedText);
      
      setFormData({ ...formData, thumbnailIdeas: ideas });
    } catch (error) {
      console.error('Error generating thumbnail ideas:', error);
      alert('Failed to generate thumbnail ideas. Please try again.');
    } finally {
      setGeneratingThumbnails(false);
    }
  };

  const removeThumbnailIdea = (index) => {
    const updated = formData.thumbnailIdeas.filter((_, i) => i !== index);
    setFormData({ ...formData, thumbnailIdeas: updated });
  };

  const analyzeScript = async () => {
    if (!formData.script || formData.script.trim().length < 50) {
      alert('Please enter a script with at least 50 characters for analysis.');
      return;
    }

    setAnalyzingScript(true);
    setShowScriptAnalysis(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1500,
          messages: [
            {
              role: "user",
              content: `Analyze this short-form video script for ${formData.platform} and predict its retention potential.

Script:
${formData.script}

Provide a detailed analysis with:
1. Overall Retention Score (0-100)
2. Hook Strength (0-100) - how well the first 3 seconds grab attention
3. Pacing Score (0-100) - how well it maintains interest
4. Payoff Score (0-100) - how satisfying the ending is
5. Key Strengths (2-3 bullet points)
6. Areas for Improvement (2-3 bullet points)
7. Specific Recommendations (2-3 actionable tips)

Format your response as JSON:
{
  "overallScore": number,
  "hookStrength": number,
  "pacing": number,
  "payoff": number,
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "recommendations": ["rec 1", "rec 2"]
}

Respond ONLY with the JSON object, no other text.`
            }
          ],
        })
      });

      const data = await response.json();
      const responseText = data.content[0].text.trim();
      
      const cleanedText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const analysis = JSON.parse(cleanedText);
      
      setFormData({ ...formData, scriptAnalysis: analysis });
    } catch (error) {
      console.error('Error analyzing script:', error);
      alert('Failed to analyze script. Please try again.');
    } finally {
      setAnalyzingScript(false);
    }
  };

  const handleExport = () => {
    const dataToExport = {
      videos: videos,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    const dataStr = JSON.stringify(dataToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `video-planner-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        if (importedData.videos && Array.isArray(importedData.videos)) {
          setVideos(importedData.videos);
          saveVideos(importedData.videos);
          alert('Videos imported successfully!');
        } else {
          alert('Invalid backup file format');
        }
      } catch (err) {
        alert('Failed to import file. Please check the file format.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClearAllData = async () => {
    try {
      // Delete all storage keys
      try {
        await window.storage.delete('video_planner_data', false);
      } catch (err) {
        // Key might not exist, that's okay
      }
      try {
        await window.storage.delete('video_planner_passcode', false);
      } catch (err) {
        // Key might not exist, that's okay
      }
      try {
        await window.storage.delete('video_planner_username', false);
      } catch (err) {
        // Key might not exist, that's okay
      }
      try {
        await window.storage.delete('video_planner_bgcolor', false);
      } catch (err) {
        // Key might not exist, that's okay
      }
      
      setVideos([]);
      setIsAuthenticated(false);
      setHasPasscode(false);
      setUsername('');
      setShowClearConfirm(false);
      alert('All data cleared successfully!');
    } catch (err) {
      alert('Failed to clear data. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className={`min-h-screen bg-gradient-to-br ${colorOptions.find(c => c.value === bgColor)?.gradient || 'from-gray-900 via-purple-900 to-gray-900'} flex items-center justify-center`}>
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className={`min-h-screen bg-gradient-to-br ${colorOptions.find(c => c.value === bgColor)?.gradient || 'from-gray-900 via-purple-900 to-gray-900'} flex items-center justify-center p-6`}>
        <div className="bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-md border border-gray-700">
          <div className="flex justify-center mb-6">
            <div className="bg-purple-100 p-4 rounded-full">
              <Lock size={32} className="text-purple-600" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-white text-center mb-2">
            {hasPasscode ? `Welcome Back${username ? ', ' + username : ''}` : 'Setup Your Account'}
          </h1>
          <p className="text-gray-400 text-center mb-6">
            {hasPasscode ? 'Enter your passcode to continue' : 'Create a passcode to secure your video planner'}
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {!hasPasscode && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Choose a username"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                {hasPasscode ? 'Passcode' : 'Create Passcode'}
              </label>
              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (hasPasscode ? handleLogin() : null)}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Enter passcode"
              />
            </div>

            {!hasPasscode && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Confirm Passcode
                </label>
                <input
                  type="password"
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSetupPasscode()}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Confirm passcode"
                />
              </div>
            )}

            <button
              onClick={hasPasscode ? handleLogin : handleSetupPasscode}
              className="w-full bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition font-medium"
            >
              {hasPasscode ? 'Login' : 'Create Account'}
            </button>
          </div>

          {!hasPasscode && (
            <p className="text-xs text-gray-500 mt-4 text-center">
              Your passcode is stored securely in your browser. Make sure to remember it!
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${colorOptions.find(c => c.value === bgColor)?.gradient || 'from-gray-900 via-purple-900 to-gray-900'} p-6`}>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="text-center mb-4">
            <h1 className="text-4xl font-bold text-white mb-2">Video Content Planner</h1>
            <p className="text-gray-300">Organize your content across all platforms</p>
          </div>
          <div className="flex justify-center gap-3 flex-wrap">
            <button
              onClick={() => setShowColorPicker(!showColorPicker)}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition flex items-center gap-2 shadow-lg hover:shadow-xl"
              title="Change background color"
            >
              <Palette size={18} /> Theme
            </button>
            <button
              onClick={handleExport}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2 shadow-lg hover:shadow-xl"
              title="Export backup"
            >
              <Download size={18} /> Export
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 shadow-lg hover:shadow-xl"
              title="Import backup"
            >
              <Upload size={18} /> Import
            </button>
            <button
              onClick={() => setShowClearConfirm(true)}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition flex items-center gap-2 shadow-lg hover:shadow-xl"
              title="Clear all data"
            >
              <Trash2 size={18} /> Clear All
            </button>
            <button
              onClick={handleLogout}
              className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImport}
          className="hidden"
        />

        {showColorPicker && (
          <div className="mb-6 bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">Choose Your Theme</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {colorOptions.map((color) => (
                <button
                  key={color.value}
                  onClick={() => {
                    saveBgColor(color.value);
                    setShowColorPicker(false);
                  }}
                  className={`p-4 rounded-lg bg-gradient-to-br ${color.gradient} border-2 ${
                    bgColor === color.value ? 'border-white' : 'border-transparent'
                  } hover:border-gray-400 transition`}
                >
                  <div className="text-white font-medium text-center">{color.name}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {showClearConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-md">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-red-100 p-2 rounded-full">
                  <AlertTriangle size={24} className="text-red-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800">Clear All Data?</h3>
              </div>
              <p className="text-gray-600 mb-6">
                This will permanently delete all your videos and reset your passcode. This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleClearAllData}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
                >
                  Yes, Clear Everything
                </button>
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={() => setShowForm(true)}
          className="mb-6 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 flex items-center gap-2 transition"
        >
          <Plus size={20} /> Add New Video
        </button>

        {showForm && (
          <div className="bg-gray-800 rounded-lg shadow-lg p-4 mb-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-3 text-white">{editingId ? 'Edit Video' : 'New Video'}</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Video Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                  placeholder="Enter your video title..."
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Platform</label>
                  <select
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                  >
                    {platforms.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                  >
                    {statuses.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Date</label>
                  <input
                    type="date"
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Video URL (optional)</label>
                  <input
                    type="url"
                    value={formData.videoUrl}
                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Notes</label>
                  <input
                    type="text"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                    placeholder="Quick notes..."
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-gray-300">AI Thumbnail Ideas</label>
                  <button
                    type="button"
                    onClick={generateThumbnailIdeas}
                    disabled={generatingThumbnails || !formData.title}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1.5 rounded-lg hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition text-xs"
                  >
                    <Sparkles size={14} />
                    {generatingThumbnails ? 'Generating...' : 'Generate'}
                  </button>
                </div>

                <textarea
                  value={thumbnailPrompt}
                  onChange={(e) => setThumbnailPrompt(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                  rows="2"
                  placeholder="Optional: Add specific details (e.g., 'surprised face', 'gaming style', 'for teens')..."
                />

                {showThumbnailGen && formData.thumbnailIdeas.length > 0 && (
                  <div className="space-y-2 mt-2 max-h-60 overflow-y-auto">
                    {formData.thumbnailIdeas.map((idea, index) => (
                      <div key={index} className="bg-gray-700 rounded p-2 border border-gray-600 relative text-xs">
                        <button
                          onClick={() => removeThumbnailIdea(index)}
                          className="absolute top-1 right-1 text-gray-400 hover:text-red-400 transition"
                        >
                          <X size={14} />
                        </button>
                        <div className="pr-5">
                          <span className="inline-block bg-purple-500 text-white text-xs font-bold px-2 py-0.5 rounded mb-1">
                            {idea.text}
                          </span>
                          <p className="text-gray-300 mb-0.5"><strong>Visual:</strong> {idea.visual}</p>
                          <p className="text-gray-300 mb-0.5"><strong>Colors:</strong> {idea.colors}</p>
                          <p className="text-gray-300"><strong>Vibe:</strong> {idea.vibe}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {generatingThumbnails && (
                  <div className="bg-gray-700 rounded-lg p-3 text-center mt-2">
                    <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500 mb-1"></div>
                    <p className="text-gray-300 text-xs">Creating ideas...</p>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-gray-300">Script & Retention Analysis</label>
                  <button
                    type="button"
                    onClick={analyzeScript}
                    disabled={analyzingScript || !formData.script || formData.script.trim().length < 50}
                    className="bg-gradient-to-r from-green-500 to-teal-500 text-white px-3 py-1.5 rounded-lg hover:from-green-600 hover:to-teal-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition text-xs"
                  >
                    <TrendingUp size={14} />
                    {analyzingScript ? 'Analyzing...' : 'Analyze'}
                  </button>
                </div>

                <textarea
                  value={formData.script}
                  onChange={(e) => setFormData({ ...formData, script: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                  rows="3"
                  placeholder="Paste your script here for AI retention analysis..."
                />

                {showScriptAnalysis && formData.scriptAnalysis && (
                  <div className="mt-2 bg-gray-700 rounded-lg p-3 border border-gray-600">
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${formData.scriptAnalysis.overallScore >= 70 ? 'text-green-400' : formData.scriptAnalysis.overallScore >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {formData.scriptAnalysis.overallScore}
                        </div>
                        <div className="text-xs text-gray-400">Overall</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${formData.scriptAnalysis.hookStrength >= 70 ? 'text-green-400' : formData.scriptAnalysis.hookStrength >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {formData.scriptAnalysis.hookStrength}
                        </div>
                        <div className="text-xs text-gray-400">Hook</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${formData.scriptAnalysis.pacing >= 70 ? 'text-green-400' : formData.scriptAnalysis.pacing >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {formData.scriptAnalysis.pacing}
                        </div>
                        <div className="text-xs text-gray-400">Pacing</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${formData.scriptAnalysis.payoff >= 70 ? 'text-green-400' : formData.scriptAnalysis.payoff >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {formData.scriptAnalysis.payoff}
                        </div>
                        <div className="text-xs text-gray-400">Payoff</div>
                      </div>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      <div>
                        <div className="text-xs font-semibold text-green-400 mb-1">✓ Strengths:</div>
                        {formData.scriptAnalysis.strengths.map((s, i) => (
                          <div key={i} className="text-xs text-gray-300 ml-2">• {s}</div>
                        ))}
                      </div>
                      
                      <div>
                        <div className="text-xs font-semibold text-yellow-400 mb-1">⚠ Improvements:</div>
                        {formData.scriptAnalysis.improvements.map((imp, i) => (
                          <div key={i} className="text-xs text-gray-300 ml-2">• {imp}</div>
                        ))}
                      </div>
                      
                      <div>
                        <div className="text-xs font-semibold text-blue-400 mb-1">💡 Recommendations:</div>
                        {formData.scriptAnalysis.recommendations.map((rec, i) => (
                          <div key={i} className="text-xs text-gray-300 ml-2">• {rec}</div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                
                {analyzingScript && (
                  <div className="bg-gray-700 rounded-lg p-3 text-center mt-2">
                    <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-green-500 mb-1"></div>
                    <p className="text-gray-300 text-xs">Analyzing retention...</p>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleSubmit}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2 transition text-sm"
                >
                  <Check size={16} /> {editingId ? 'Update' : 'Add'}
                </button>
                <button
                  onClick={handleCancel}
                  className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {videos.length === 0 ? (
          <div className="bg-gray-800 rounded-lg shadow-lg p-12 text-center border border-gray-700">
            <p className="text-gray-400 text-lg">No videos planned yet. Click Add New Video to get started!</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {videos.map(video => (
              <div key={video.id} className="bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition border border-gray-700">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-3 h-3 rounded-full ${platformColors[video.platform]}`}></div>
                      <h3 className="text-xl font-semibold text-white">{video.title}</h3>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="text-sm font-medium text-gray-300 bg-gray-700 px-3 py-1 rounded-full">
                        {video.platform}
                      </span>
                      <span className={`text-sm font-medium px-3 py-1 rounded-full ${statusColors[video.status]}`}>
                        {video.status}
                      </span>
                      {video.scheduledDate && (
                        <span className="text-sm text-gray-300 flex items-center gap-1 bg-blue-900 px-3 py-1 rounded-full">
                          <Calendar size={14} /> {video.scheduledDate}
                        </span>
                      )}
                    </div>
                    
                    {video.notes && (
                      <p className="text-gray-400 text-sm mt-2">{video.notes}</p>
                    )}

                    {video.thumbnailIdeas && video.thumbnailIdeas.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs font-medium text-gray-400 mb-2">💡 Thumbnail Ideas:</p>
                        <div className="space-y-2">
                          {video.thumbnailIdeas.map((idea, idx) => (
                            <div key={idx} className="bg-gray-700 rounded p-2 text-xs">
                              <span className="inline-block bg-purple-600 text-white px-2 py-0.5 rounded text-xs font-bold mr-2">
                                {idea.text}
                              </span>
                              <span className="text-gray-300">{idea.visual}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {video.scriptAnalysis && (
                      <div className="mt-3 bg-gray-700 rounded p-3">
                        <p className="text-xs font-medium text-gray-400 mb-2">📊 Retention Analysis:</p>
                        <div className="grid grid-cols-4 gap-2">
                          <div className="text-center bg-gray-800 rounded p-2">
                            <div className={`text-lg font-bold ${video.scriptAnalysis.overallScore >= 70 ? 'text-green-400' : video.scriptAnalysis.overallScore >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                              {video.scriptAnalysis.overallScore}
                            </div>
                            <div className="text-xs text-gray-400">Overall</div>
                          </div>
                          <div className="text-center bg-gray-800 rounded p-2">
                            <div className={`text-lg font-bold ${video.scriptAnalysis.hookStrength >= 70 ? 'text-green-400' : video.scriptAnalysis.hookStrength >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                              {video.scriptAnalysis.hookStrength}
                            </div>
                            <div className="text-xs text-gray-400">Hook</div>
                          </div>
                          <div className="text-center bg-gray-800 rounded p-2">
                            <div className={`text-lg font-bold ${video.scriptAnalysis.pacing >= 70 ? 'text-green-400' : video.scriptAnalysis.pacing >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                              {video.scriptAnalysis.pacing}
                            </div>
                            <div className="text-xs text-gray-400">Pacing</div>
                          </div>
                          <div className="text-center bg-gray-800 rounded p-2">
                            <div className={`text-lg font-bold ${video.scriptAnalysis.payoff >= 70 ? 'text-green-400' : video.scriptAnalysis.payoff >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                              {video.scriptAnalysis.payoff}
                            </div>
                            <div className="text-xs text-gray-400">Payoff</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {video.videoUrl && (
                      <a
                        href={video.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 mt-2 transition"
                      >
                        <ExternalLink size={14} /> View Video
                      </a>
                    )}
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleEdit(video)}
                      className="p-2 text-blue-400 hover:bg-gray-700 rounded-lg transition"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(video.id)}
                      className="p-2 text-red-400 hover:bg-gray-700 rounded-lg transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}