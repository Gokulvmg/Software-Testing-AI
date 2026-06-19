# User Profile & Activity Tracking Features

## Overview
Complete implementation of user profile management and activity history tracking system with comprehensive API endpoints and database models.

## ✅ Implemented Features

### 1. **Database Models**

#### UserSettings Model
```python
class UserSettings(Base):
    __tablename__ = "user_settings"
    
    # Notification preferences
    email_notifications: Boolean (default: True)
    analysis_complete_notification: Boolean (default: True)
    
    # Analysis preferences
    default_language: String (default: "python")
    auto_analyze: Boolean (default: False)
    preferred_analysis_type: String (default: "full")
    
    # UI preferences
    theme: String (default: "dark")
    sidebar_collapsed: Boolean (default: False)
    results_per_page: Integer (default: 10)
    
    # Privacy settings
    share_analytics: Boolean (default: False)
    public_profile: Boolean (default: False)
```

#### UserActivityLog Model
```python
class UserActivityLog(Base):
    __tablename__ = "user_activity_logs"
    
    activity_type: String  # login, logout, analysis_created, analysis_deleted, profile_updated, settings_changed
    description: String
    ip_address: String (nullable)
    user_agent: String (nullable)
    extra_data: JSON (nullable)
    created_at: DateTime
```

#### Updated User Model
```python
class User(Base):
    # New profile fields
    last_login: DateTime
    full_name: String (nullable)
    avatar_url: String (nullable)
    bio: Text (nullable)
    
    # Relationships
    settings: One-to-One with UserSettings
    activity_logs: One-to-Many with UserActivityLog
    analyses: One-to-Many with CodeAnalysis (cascade delete)
```

---

## 🔧 API Endpoints

### Profile Management

#### **GET** `/api/users/profile`
Get current user's profile information
- **Auth Required**: Yes
- **Response**: UserProfileResponse
```json
{
  "id": 1,
  "username": "johndoe",
  "email": "john@example.com",
  "full_name": "John Doe",
  "bio": "Software developer",
  "avatar_url": "https://example.com/avatar.jpg",
  "is_active": true,
  "last_login": "2024-01-15T10:30:00",
  "created_at": "2024-01-01T08:00:00"
}
```

#### **PUT** `/api/users/profile`
Update current user's profile
- **Auth Required**: Yes
- **Body**: UserProfileUpdate
```json
{
  "full_name": "John Doe",
  "bio": "Senior Software Developer",
  "avatar_url": "https://example.com/new-avatar.jpg"
}
```
- **Response**: Updated UserProfileResponse
- **Activity Log**: Creates "profile_updated" log entry

---

### Settings Management

#### **GET** `/api/users/settings`
Get current user's settings (auto-creates if doesn't exist)
- **Auth Required**: Yes
- **Response**: UserSettingsResponse
```json
{
  "id": 1,
  "user_id": 1,
  "email_notifications": true,
  "analysis_complete_notification": true,
  "default_language": "python",
  "auto_analyze": false,
  "preferred_analysis_type": "full",
  "theme": "dark",
  "sidebar_collapsed": false,
  "results_per_page": 10,
  "share_analytics": false,
  "public_profile": false,
  "created_at": "2024-01-01T08:00:00",
  "updated_at": "2024-01-15T10:30:00"
}
```

#### **PUT** `/api/users/settings`
Update current user's settings
- **Auth Required**: Yes
- **Body**: UserSettingsUpdate (all fields optional)
```json
{
  "theme": "light",
  "default_language": "java",
  "results_per_page": 20,
  "email_notifications": false
}
```
- **Response**: Updated UserSettingsResponse
- **Activity Log**: Creates "settings_changed" log entry

---

### Activity History

#### **GET** `/api/users/activity?page=1&page_size=20`
Get current user's activity history with pagination
- **Auth Required**: Yes
- **Query Parameters**:
  - `page`: Page number (default: 1)
  - `page_size`: Items per page (default: 20)
- **Response**: UserActivityListResponse
```json
{
  "activities": [
    {
      "id": 45,
      "activity_type": "analysis_created",
      "description": "Analyzed example.java (java)",
      "ip_address": null,
      "user_agent": null,
      "extra_data": {
        "analysis_id": 12,
        "language": "java",
        "file_name": "example.java"
      },
      "created_at": "2024-01-15T10:30:00"
    },
    {
      "id": 44,
      "activity_type": "login",
      "description": "User johndoe logged in",
      "ip_address": null,
      "user_agent": null,
      "extra_data": null,
      "created_at": "2024-01-15T10:00:00"
    }
  ],
  "total": 45,
  "page": 1,
  "page_size": 20
}
```

---

## 🔄 Automatic Activity Logging

The following actions automatically create activity log entries:

### 1. **Login** (`activity_type: "login"`)
- Triggered on: Successful user authentication
- Description: "User {username} logged in"
- Also updates: `user.last_login` timestamp

### 2. **Profile Update** (`activity_type: "profile_updated"`)
- Triggered on: PUT `/api/users/profile`
- Description: "User updated their profile"

### 3. **Settings Change** (`activity_type: "settings_changed"`)
- Triggered on: PUT `/api/users/settings`
- Description: "User updated their settings"

### 4. **Analysis Created** (`activity_type: "analysis_created"`)
- Triggered on: POST `/api/analysis/analyze-v2` (successful completion)
- Description: "Analyzed {file_name} ({language})"
- Metadata includes:
  - `analysis_id`: Database ID
  - `language`: Programming language
  - `file_name`: Name of analyzed file

### 5. **Analysis Deleted** (`activity_type: "analysis_deleted"`)
- Triggered on: DELETE `/api/analysis/{analysis_id}`
- Description: "Deleted analysis of {file_name}"
- Metadata includes:
  - `analysis_id`: Deleted analysis ID
  - `file_name`: Name of deleted file

---

## 📦 Schemas Added

### UserProfileUpdate
```python
class UserProfileUpdate(BaseModel):
    full_name: Optional[str]
    bio: Optional[str]
    avatar_url: Optional[str]
```

### UserProfileResponse
```python
class UserProfileResponse(BaseModel):
    id: int
    username: str
    email: str
    full_name: Optional[str]
    bio: Optional[str]
    avatar_url: Optional[str]
    is_active: bool
    last_login: Optional[datetime]
    created_at: datetime
```

### UserSettingsUpdate
```python
class UserSettingsUpdate(BaseModel):
    email_notifications: Optional[bool]
    analysis_complete_notification: Optional[bool]
    default_language: Optional[str]
    auto_analyze: Optional[bool]
    preferred_analysis_type: Optional[str]
    theme: Optional[str]
    sidebar_collapsed: Optional[bool]
    results_per_page: Optional[int]
    share_analytics: Optional[bool]
    public_profile: Optional[bool]
```

### UserSettingsResponse
```python
class UserSettingsResponse(BaseModel):
    id: int
    user_id: int
    # ... all setting fields
    created_at: datetime
    updated_at: datetime
```

### UserActivityResponse
```python
class UserActivityResponse(BaseModel):
    id: int
    activity_type: str
    description: str
    ip_address: Optional[str]
    user_agent: Optional[str]
    extra_data: Optional[Dict[str, Any]]
    created_at: datetime
```

### UserActivityListResponse
```python
class UserActivityListResponse(BaseModel):
    activities: List[UserActivityResponse]
    total: int
    page: int
    page_size: int
```

---

## 🧪 Testing Guide

### 1. Test Profile Management

```bash
# Get profile
curl -X GET http://localhost:8000/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN"

# Update profile
curl -X PUT http://localhost:8000/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "John Doe",
    "bio": "Full-stack developer",
    "avatar_url": "https://example.com/avatar.jpg"
  }'
```

### 2. Test Settings

```bash
# Get settings
curl -X GET http://localhost:8000/api/users/settings \
  -H "Authorization: Bearer YOUR_TOKEN"

# Update settings
curl -X PUT http://localhost:8000/api/users/settings \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "theme": "light",
    "default_language": "java",
    "results_per_page": 20
  }'
```

### 3. Test Activity History

```bash
# Get first page (20 items)
curl -X GET "http://localhost:8000/api/users/activity?page=1&page_size=20" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get second page
curl -X GET "http://localhost:8000/api/users/activity?page=2&page_size=20" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🚀 Next Steps: Frontend Implementation

### Create Profile Page (`src/pages/Profile.tsx`)
```tsx
import React, { useState, useEffect } from 'react';
import { User, Camera, Save } from 'lucide-react';
import { userAPI } from '../api';

const Profile: React.FC = () => {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    bio: '',
    avatar_url: ''
  });
  
  useEffect(() => {
    loadProfile();
  }, []);
  
  const loadProfile = async () => {
    const data = await userAPI.getProfile();
    setProfile(data);
    setFormData({
      full_name: data.full_name || '',
      bio: data.bio || '',
      avatar_url: data.avatar_url || ''
    });
  };
  
  const handleSave = async () => {
    await userAPI.updateProfile(formData);
    await loadProfile();
    setEditing(false);
  };
  
  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Profile display and edit form */}
    </div>
  );
};
```

### Create Settings Page (`src/pages/Settings.tsx`)
```tsx
import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save } from 'lucide-react';
import { userAPI } from '../api';

const Settings: React.FC = () => {
  const [settings, setSettings] = useState(null);
  
  useEffect(() => {
    loadSettings();
  }, []);
  
  const loadSettings = async () => {
    const data = await userAPI.getSettings();
    setSettings(data);
  };
  
  const handleUpdate = async (field: string, value: any) => {
    await userAPI.updateSettings({ [field]: value });
    await loadSettings();
  };
  
  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Settings form with toggles and selectors */}
    </div>
  );
};
```

### Add to API Client (`src/api/index.ts`)
```typescript
export const userAPI = {
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get('/api/users/profile');
    return response.data;
  },
  
  updateProfile: async (data: UserProfileUpdate): Promise<UserProfile> => {
    const response = await api.put('/api/users/profile', data);
    return response.data;
  },
  
  getSettings: async (): Promise<UserSettings> => {
    const response = await api.get('/api/users/settings');
    return response.data;
  },
  
  updateSettings: async (data: UserSettingsUpdate): Promise<UserSettings> => {
    const response = await api.put('/api/users/settings', data);
    return response.data;
  },
  
  getActivity: async (page = 1, pageSize = 20): Promise<ActivityList> => {
    const response = await api.get('/api/users/activity', {
      params: { page, page_size: pageSize }
    });
    return response.data;
  }
};
```

---

## 📋 Database Migration

After implementing these features, you'll need to:

1. **Delete old database** (if backend is running, stop it first):
```powershell
# Navigate to backend directory
cd c:\Users\USER\OneDrive\Desktop\gokul_project\STA\STA\backend

# Stop backend if running (Ctrl+C in terminal)

# Delete database
Remove-Item -Force database.db
```

2. **Restart backend** to create new tables:
```powershell
cd backend
.\env\Scripts\activate
python main.py
```

The new tables will be automatically created:
- `user_settings`
- `user_activity_logs`
- Updated `users` table with new fields

---

## 🎯 Summary

**What's Been Implemented:**
✅ UserSettings model with 11 preferences
✅ UserActivityLog model with flexible extra_data field
✅ User model enhancements (last_login, full_name, bio, avatar_url)
✅ 5 API endpoints (profile get/update, settings get/update, activity list)
✅ Automatic activity logging for 5 event types
✅ Complete Pydantic schemas for all operations
✅ Pagination support for activity history
✅ Cascade delete relationships

**What's Needed (Frontend):**
⏳ Profile page with edit form
⏳ Settings page with preference controls
⏳ Activity history display component
⏳ Update navigation to include Profile and Settings links

**Backend Status:** ✅ 100% Complete
**Frontend Status:** ⏳ Needs implementation (reference code provided above)
