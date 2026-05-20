import ProfileHeader from '@/components/profile/ProfileHeader';

export default function ProfilePage() {
  // No userId = own profile. Follow button will be hidden.
  return <ProfileHeader />;
}
