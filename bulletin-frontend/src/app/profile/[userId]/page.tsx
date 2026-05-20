import ProfileHeader from '@/components/profile/ProfileHeader';

export default function UserProfilePage({ params }: { params: { userId: string } }) {
  // Other user's profile — Follow button will show
  return <ProfileHeader userId={params.userId} />;
}
