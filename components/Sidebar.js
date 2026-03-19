'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'

const NAV_LINKS = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: (
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    href: '/agents',
    label: 'Agenci',
    icon: (
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
      </svg>
    ),
  },
  {
    href: '/cron',
    label: 'Cron Jobs',
    icon: (
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 3" />
      </svg>
    ),
  },
  {
    href: '/system',
    label: 'System',
    icon: (
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </svg>
    ),
  },
  {
    href: '/config',
    label: 'Konfiguracja',
    icon: (
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2" />
      </svg>
    ),
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [loggingOut, setLoggingOut] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
      if (window.innerWidth >= 768) {
        setSidebarOpen(false)
      }
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const handleNavClick = (href) => {
    router.push(href)
    if (isMobile) {
      setSidebarOpen(false)
    }
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  return (
    <>
      {/* Mobile header with hamburger */}
      {isMobile && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: '56px',
            backgroundColor: '#0d0d0d',
            borderBottom: '1px solid #2d0a0a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 16px',
            zIndex: 40,
          }}
        >
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#DC143C',
              cursor: 'pointer',
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div style={{ fontSize: '12px', fontWeight: '700', letterSpacing: '0.1em', color: '#DC143C' }}>
            PANEL
          </div>
          <div style={{ width: '40px' }} />
        </div>
      )}

      {/* Overlay for mobile */}
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 30,
            marginTop: '56px',
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          position: isMobile ? 'fixed' : 'fixed',
          left: 0,
          top: isMobile ? '56px' : 0,
          bottom: 0,
          width: isMobile ? '280px' : '240px',
          backgroundColor: '#0d0d0d',
          borderRight: '1px solid #2d0a0a',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 35,
          transform: isMobile && !sidebarOpen ? 'translateX(-100%)' : 'translateX(0)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
        }}
      >
        {/* Logo - only show on desktop */}
        {!isMobile && (
          <div
            style={{
              padding: '24px 20px 20px',
              borderBottom: '1px solid #2d0a0a',
            }}
          >
            <div
              style={{
                fontSize: '13px',
                fontWeight: '700',
                letterSpacing: '0.15em',
                background: 'linear-gradient(135deg, #DC143C 0%, #ff4d6d 50%, #DC143C 100%)',
                backgroundSize: '200% 200%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textShadow: 'none',
                animation: 'gradient-shift 4s ease infinite',
              }}
            >
              PANEL STEROWANIA
            </div>
            <div style={{ fontSize: '10px', color: '#555', marginTop: '4px', letterSpacing: '0.08em' }}>
              OpenClaw Control Interface
            </div>
          </div>
        )}

        {/* Logo - mobile version */}
        {isMobile && (
          <div
            style={{
              padding: '16px 20px',
              borderBottom: '1px solid #2d0a0a',
            }}
          >
            <div
              style={{
                fontSize: '12px',
                fontWeight: '700',
                letterSpacing: '0.15em',
                background: 'linear-gradient(135deg, #DC143C 0%, #ff4d6d 50%, #DC143C 100%)',
                backgroundSize: '200% 200%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                animation: 'gradient-shift 4s ease infinite',
              }}
            >
              STEROWANIE
            </div>
          </div>
        )}

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + '/')
            return (
              <NavItem
                key={link.href}
                href={link.href}
                label={link.label}
                icon={link.icon}
                isActive={isActive}
                onClick={() => handleNavClick(link.href)}
                isMobile={isMobile}
              />
            )
          })}
        </nav>

        {/* Bottom section */}
        <div style={{ padding: '12px', borderTop: '1px solid #2d0a0a' }}>
          {/* Status indicator */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 10px',
              marginBottom: '8px',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: '#22C55E',
                display: 'inline-block',
                animation: 'dot-pulse 1.5s ease-in-out infinite',
              }}
            />
            <span style={{ fontSize: '11px', color: '#888', letterSpacing: '0.05em' }}>ONLINE</span>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            style={{
              width: '100%',
              padding: '9px 12px',
              background: 'transparent',
              border: '1px solid #2d0a0a',
              borderRadius: '6px',
              color: '#888',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#DC143C'
              e.currentTarget.style.color = '#DC143C'
              e.currentTarget.style.backgroundColor = 'rgba(220,20,60,0.05)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#2d0a0a'
              e.currentTarget.style.color = '#888'
              e.currentTarget.style.backgroundColor = 'transparent'
            }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
            </svg>
            {loggingOut ? 'Wylogowywanie...' : 'Wyloguj'}
          </button>
        </div>

        <style>{`
          @keyframes gradient-shift {
            0%, 100% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
          }
          @keyframes dot-pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.5; transform: scale(0.85); }
          }
        `}</style>
      </aside>
    </>
  )
}

function NavItem({ href, label, icon, isActive, onClick, isMobile }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: isMobile ? '12px 16px' : '10px 20px',
        margin: isMobile ? '4px 8px' : '2px 8px',
        borderRadius: '6px',
        cursor: 'pointer',
        position: 'relative',
        backgroundColor: isActive
          ? 'rgba(220,20,60,0.12)'
          : hovered
            ? 'rgba(220,20,60,0.05)'
            : 'transparent',
        color: isActive ? '#DC143C' : hovered ? '#F5F5F5' : '#888',
        borderLeft: isActive ? '3px solid #DC143C' : '3px solid transparent',
        transition: 'all 0.2s ease',
        boxShadow: isActive ? '0 0 12px rgba(220,20,60,0.1)' : 'none',
      }}
    >
      <span style={{ flexShrink: 0 }}>{icon}</span>
      <span style={{ fontSize: isMobile ? '14px' : '13px', fontWeight: isActive ? '600' : '400', letterSpacing: '0.03em' }}>
        {label}
      </span>
      {isActive && (
        <span
          style={{
            position: 'absolute',
            right: '8px',
            width: '4px',
            height: '4px',
            borderRadius: '50%',
            backgroundColor: '#DC143C',
            boxShadow: '0 0 6px rgba(220,20,60,0.8)',
          }}
        />
      )}
    </div>
  )
}
