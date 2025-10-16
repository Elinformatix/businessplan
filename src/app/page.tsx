'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle, Zap, Shield, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function HomePage() {
  const features = [
    {
      icon: Zap,
      title: 'Fast & Efficient',
      description: 'Built with modern technologies for optimal performance',
    },
    {
      icon: Shield,
      title: 'Type-Safe',
      description: 'End-to-end type safety with TypeScript and tRPC',
    },
    {
      icon: Users,
      title: 'Collaborative',
      description: 'Work together with your team in real-time',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">P</span>
            </div>
            <span className="font-bold text-xl">Planner</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/plans"
              className="text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              Plans
            </Link>
            <Button variant="primary" size="sm">
              Get Started
            </Button>
          </div>
        </nav>
      </header>

      <main>
        <section className="container mx-auto px-4 py-20 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
              Plan Better, Deliver Faster
            </h1>
            <p className="text-xl text-neutral-600 mb-8">
              A modern planning platform built with Next.js, tRPC, and React
              Query. Experience type-safe development and seamless data fetching.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/plans">
                <Button variant="primary" size="lg" icon={ArrowRight} iconPosition="right">
                  View Plans
                </Button>
              </Link>
              <Button variant="outline" size="lg">
                Learn More
              </Button>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} hoverable>
                  <CardHeader
                    title={feature.title}
                    subtitle={feature.description}
                  />
                  <CardContent>
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                      <Icon className="w-6 h-6 text-primary-600" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="container mx-auto px-4 py-16">
          <Card>
            <CardHeader
              title="Technology Stack"
              subtitle="Built with modern, battle-tested technologies"
            />
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  'Next.js 15 with App Router',
                  'TypeScript for type safety',
                  'tRPC for end-to-end type safety',
                  'React Query for state management',
                  'Tailwind CSS for styling',
                  'Lucide Icons for beautiful icons',
                ].map((tech) => (
                  <div key={tech} className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-neutral-700">{tech}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      <footer className="container mx-auto px-4 py-8 mt-20 border-t border-neutral-200">
        <div className="text-center text-neutral-600 text-sm">
          <p>© 2024 Planner. Built with ❤️ using Next.js and tRPC.</p>
        </div>
      </footer>
    </div>
  );
}
