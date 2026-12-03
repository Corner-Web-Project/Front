import { Link, NavLink } from 'react-router';
import { useAuth } from "../context/auth"


export default function Nav(){
  const { user, logout } = useAuth()

  return(
    <nav className='w-full h-[80px] flex justify-around items-center text-[1.05vw] text-[rgba(1,75,170,0.73)] '>
      <Link to="/" className='w-[8.4vw] transition duration-300 ease-linear hover:scale-110 '><img className='' src="/mainLogo.svg" alt="" /></Link>

      <div className="w-auto flex justify-evenly">
        <NavLink to="/"
          className={({ isActive }) => 
            `whitespace-nowrap transition duration-250 ease-linear mr-[2.24vw] group flex items-end overflow-hidden
            ${isActive ? 'border-b-1 hover:scale-110 text-[#014BAA] font-medium' : 'hover:text-[#014BAA] hover:scale-110 hover:font-medium hover:border-b-1'}
            `
          }>About Us</NavLink>
        <NavLink 
          to="/Schedule" 
          className={({ isActive }) => 
            `whitespace-nowrap transition duration-250 ease-linear mr-[2.24vw]
            ${isActive ? 'border-b-1 hover:scale-110 text-[#014BAA] font-medium' : 'hover:text-[#014BAA] hover:scale-110 hover:font-medium hover:border-b-1'}
            `
          }>Schedule</NavLink>
        <NavLink 
          to="/Project" 
          className={({ isActive }) => 
            `whitespace-nowrap transition duration-250 ease-linear mr-[2.24vw]
            ${isActive ? 'border-b-1 hover:scale-110 text-[#014BAA] font-medium' : 'hover:text-[#014BAA] hover:scale-110 hover:font-medium hover:border-b-1'}
            `
          }>Project</NavLink>
        <NavLink 
          to="/ITNews" 
          className={({ isActive }) => 
            `whitespace-nowrap transition duration-250 ease-linear mr-[2.24vw]
            ${isActive ? 'border-b-1 hover:scale-110 text-[#014BAA] font-medium' : 'hover:text-[#014BAA] hover:scale-110 hover:font-medium hover:border-b-1'}
            `
          }>IT News</NavLink>
        <NavLink 
          to="/Notice" 
          className={({ isActive }) => 
            `whitespace-nowrap transition duration-250 ease-linear mr-[2.24vw]
            ${isActive ? 'border-b-1 hover:scale-110 text-[#014BAA] font-medium' : 'hover:text-[#014BAA] hover:scale-110 hover:font-medium hover:border-b-1'}
            `
          }>Notice</NavLink>
        <NavLink 
          to="/Fortune" 
          className={({ isActive }) => 
            `whitespace-nowrap transition duration-250 ease-linear mr-[2.24vw]
            ${isActive ? 'border-b-1 hover:scale-110 text-[#014BAA] font-medium' : 'hover:text-[#014BAA] hover:scale-110 hover:font-medium hover:border-b-1'}
            `
          }>Fortune</NavLink>
        <NavLink 
          to="/Join" 
          className={({ isActive }) => 
            `whitespace-nowrap transition duration-250 ease-linear
            ${isActive ? 'border-b-1 hover:scale-110 text-[#014BAA] font-medium' : 'hover:text-[#014BAA] hover:scale-110 hover:font-medium hover:border-b-1'}
            `
          }>Join</NavLink>
      </div>
      
      {user ? (
        <div className="flex items-center">
          <span className="text-[#014BAA] font-medium mr-3">
            {user.role === 'ADMIN' ? '관리자' : `${user.name}님`}
          </span>

          <button
            onClick={logout}
            className="
              border-l border-[#014BAA]/20
              pl-3
              text-[#014BAA]/55
              transition duration-200
              hover:text-[#014BAA]
            "
          >
            logout
          </button>

          {/* 운영진(ADMIN)만 관리자 페이지 이동 버튼 표시 */}
          {user.role === "ADMIN" && (
            <Link
              to="/Admin"
              className="
                ml-3
                border-l border-[#014BAA]/20
                pl-3
                text-[#014BAA]/55
                transition duration-200
                hover:text-[#014BAA]
              "
            >
              Admin
            </Link>
          )}
        </div>
      ) : (
        <NavLink to="/SignIn">
          SignIn
        </NavLink>
      )}
    </nav>
  );
}
