// Update for src/api/index.ts
// Find the analyzeCode function and replace it with this:

export const analysisAPI = {
  // ... other methods stay the same ...

  analyzeCode: async (data: { 
    file_name: string; 
    code_content: string; 
    language?: string;  // Add this line
    analysis_type: string 
  }) => {
    // Change endpoint to analyze-v2
    const response = await client.post('/api/analysis/analyze-v2', data);
    return response.data;
  },

  // ... rest of the methods stay the same ...
};

// FULL CODE - Replace entire analysisAPI export:

export const analysisAPI = {
  analyzeCode: async (data: { 
    file_name: string; 
    code_content: string; 
    language?: string;
    analysis_type: string 
  }) => {
    const response = await client.post('/api/analysis/analyze-v2', data);
    return response.data;
  },

  uploadAndAnalyze: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await client.post('/api/analysis/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  listAnalyses: async (skip: number = 0, limit: number = 10) => {
    const response = await client.get(`/api/analysis/list?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  getAnalysis: async (id: number) => {
    const response = await client.get(`/api/analysis/${id}`);
    return response.data;
  },

  deleteAnalysis: async (id: number) => {
    const response = await client.delete(`/api/analysis/${id}`);
    return response.data;
  },
};
