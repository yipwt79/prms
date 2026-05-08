import type { ReactNode } from 'react'

import {
  UserIcon,
  SettingsIcon,
  CreditCardIcon,
  UsersIcon,
  SquarePenIcon,
  CirclePlusIcon,
  ShieldUser,
  User,
  LogOutIcon
} from 'lucide-react'

import { Avatar, AvatarImage, AvatarFallback } from '#/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '#/components/ui/dropdown-menu'

import {
  useNavigate, Link
} from "@tanstack/react-router";
import { useLogoutUser } from "#/hooks/react-query/logout-user";
import {
  useAuthStore,
  useSetCurrentUser,
  useSetIsAuthenticated,
} from "#/zustand-stores/auth";

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
}

const ProfileDropdown = ({ trigger, defaultOpen, align = 'end' }: Props) => {
  const state = useAuthStore.getState();
  const isAdmin = state.currentUser?.roles.includes('admin') ?? false;

  const { mutate: logout } = useLogoutUser();
  const navigate = useNavigate();
  const setIsAuthenticated = useSetIsAuthenticated();
  const setCurrentUser = useSetCurrentUser();

  const handleLogout = () => {
    console.log('handleLogout');
    setIsAuthenticated(false);
    logout(undefined, {
      onSuccess: () => {
        setCurrentUser(null);
        setIsAuthenticated(false);
        navigate({ to: "/" });
      },
    });
  };

  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent className='w-80' align={align || 'end'}>
        <DropdownMenuLabel className='flex items-center gap-4 px-4 py-2.5 font-normal'>
          <div className='relative'>
            <Avatar className='size-10'>
              <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' alt='John Doe' />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <span className='ring-card absolute right-0 bottom-0 block size-2 rounded-full bg-green-600 ring-2' />
          </div>
          <div className='flex flex-1 flex-col items-start'>
            <span className='text-foreground text-lg font-semibold'>{state.currentUser?.fullName}</span>
            <span className='text-muted-foreground text-base'>{state.currentUser?.email}</span>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem className='px-4 py-2.5 text-base'>
            <User className='text-foreground size-5' />
            <Link to='/dashboard'><span>Passenger dashboard</span></Link>            
          </DropdownMenuItem>
          {isAdmin && <DropdownMenuItem className='px-4 py-2.5 text-base'>
            <ShieldUser className='text-foreground size-5' />
            <Link to='/admin'><span>Admin dashboard</span></Link>
          </DropdownMenuItem>}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant='destructive' className='px-4 py-2.5 text-base'>
          <LogOutIcon className='size-5' />
          {/* <span>Logout</span> */}
          <button
            onClick={handleLogout}
          >
            Logout
          </button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ProfileDropdown
