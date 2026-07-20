import { useForm } from 'react-hook-form';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiUpload, FiTrash2 } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import ConfirmDialog from '../components/ConfirmDialog';
import { getInitials } from '../utils/formatters';

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const profileForm = useForm({
    defaultValues: { name: user?.name || '', email: user?.email || '' },
  });
  const passwordForm = useForm();

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const onProfileSubmit = async (data) => {
    setSavingProfile(true);
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('email', data.email);
      if (avatarFile) formData.append('avatar', avatarFile);

      const { data: res } = await userService.updateProfile(formData);
      updateUser(res.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    setSavingPassword(true);
    try {
      await userService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Password changed successfully');
      passwordForm.reset();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await userService.deleteAccount();
      toast.success('Account deleted');
      logout();
    } catch (err) {
      toast.error('Failed to delete account');
    }
  };

  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Profile Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your account information and security
        </p>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-slate-800 dark:text-white mb-4">Personal Information</h3>
        <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
          <div className="flex items-center gap-4">
            {avatarPreview ? (
              <img src={avatarPreview} alt="avatar" className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <div className="h-16 w-16 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 flex items-center justify-center text-lg font-semibold">
                {getInitials(user?.name)}
              </div>
            )}
            <label className="btn-secondary cursor-pointer">
              <FiUpload /> Change Photo
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </label>
          </div>

          <div>
            <label className="label">Full Name</label>
            <input className="input-field" {...profileForm.register('name', { required: true })} />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input-field" {...profileForm.register('email', { required: true })} />
          </div>

          <button type="submit" disabled={savingProfile} className="btn-primary">
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-slate-800 dark:text-white mb-4">Change Password</h3>
        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input
              type="password"
              className="input-field"
              {...passwordForm.register('currentPassword', { required: true })}
            />
          </div>
          <div>
            <label className="label">New Password</label>
            <input
              type="password"
              className="input-field"
              {...passwordForm.register('newPassword', { required: true, minLength: 6 })}
            />
          </div>
          <button type="submit" disabled={savingPassword} className="btn-primary">
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      <div className="card p-6 border border-red-100 dark:border-red-900/40">
        <h3 className="font-semibold text-red-600 mb-2">Danger Zone</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Deleting your account is permanent and will remove all your tasks. This cannot be undone.
        </p>
        <button onClick={() => setConfirmDelete(true)} className="btn-danger">
          <FiTrash2 /> Delete Account
        </button>
      </div>

      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Account"
        message="Are you absolutely sure? This will permanently delete your account and all associated tasks."
        confirmText="Delete My Account"
      />
    </div>
  );
};

export default Profile;
