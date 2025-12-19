/// <reference types="vite/client" />
import type { ReactNode } from 'react'
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
  Link,
} from '@tanstack/react-router'
import { AppProvider } from '../contexts/AppContext'
import '../styles/globals.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Portfolio - SMPF',
      },
    ],
  }),
  component: RootComponent,
})

function RootComponent() {
  return (
    <RootDocument>
      <AppProvider>
        <Outlet />
      </AppProvider>
    </RootDocument>
  )
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <div className="min-h-screen bg-gray-50">
          {/* Navigation */}
          <nav className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16">
                <div className="flex space-x-8">
                  <Link 
                    to="/" 
                    className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 border-b-2 border-transparent hover:border-gray-300"
                    activeProps={{ className: "inline-flex items-center px-1 pt-1 text-sm font-medium text-blue-600 border-b-2 border-blue-500" }}
                  >
                    Home
                  </Link>
                  <Link 
                    to="/health-check" 
                    className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 border-b-2 border-transparent hover:border-gray-300"
                    activeProps={{ className: "inline-flex items-center px-1 pt-1 text-sm font-medium text-blue-600 border-b-2 border-blue-500" }}
                  >
                    Health Check
                  </Link>
                </div>
              </div>
            </div>
          </nav>
          
          {/* Main Content */}
          <main className="p-6">
            {children}
          </main>
        </div>
        <Scripts />
      </body>
    </html>
  )
}

