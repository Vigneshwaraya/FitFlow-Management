import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dumbbell, Users, Shield, CreditCard, ArrowRight, BarChart3, Zap, Clock } from "lucide-react";

const features = [
  { icon: Shield, title: "Role-Based Access", description: "Admin, Trainer, and Member roles with secure access control and RLS policies" },
  { icon: Users, title: "Member Management", description: "Track memberships, assign trainers, and manage detailed member profiles" },
  { icon: Dumbbell, title: "Workout Plans", description: "Trainers create and assign personalized workout plans for their members" },
  { icon: CreditCard, title: "Payment Tracking", description: "Complete payment history, invoices, and automated membership billing" },
  { icon: BarChart3, title: "Analytics Dashboard", description: "Real-time charts showing signups, revenue, and membership trends" },
  { icon: Clock, title: "Plan Management", description: "Create and manage flexible membership plans with custom pricing and durations" },
];

const stats = [
  { value: "99.9%", label: "Uptime" },
  { value: "3", label: "User Roles" },
  { value: "Real-time", label: "Analytics" },
  { value: "Secure", label: "Auth & RLS" },
];

export default function Index() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b border-border sticky top-0 z-50 bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Dumbbell className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold text-lg">GymPro</span>
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" asChild><Link to="/login">Sign In</Link></Button>
            <Button className="gradient-primary" asChild><Link to="/signup">Get Started</Link></Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 md:py-32 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-xs text-primary mb-6 animate-fade-in">
          <Zap className="h-3 w-3" />
          Production-Ready Gym Management
        </div>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold max-w-4xl mx-auto leading-[1.1] animate-fade-in">
          Manage Your Gym
          <span className="text-primary"> Effortlessly</span>
        </h1>
        <p className="text-muted-foreground text-lg md:text-xl mt-6 max-w-2xl mx-auto animate-fade-in leading-relaxed">
          A complete gym management solution with membership tracking, workout plans, payment processing, and role-based access for admins, trainers, and members.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10 animate-fade-in">
          <Button size="lg" className="gradient-primary text-base px-8" asChild>
            <Link to="/signup">Get Started Free <ArrowRight className="h-4 w-4 ml-2" /></Link>
          </Button>
          <Button size="lg" variant="outline" className="text-base px-8" asChild>
            <Link to="/login">Sign In</Link>
          </Button>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-card/50">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center animate-fade-in">
                <p className="text-2xl md:text-3xl font-heading font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-20 md:py-28">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-heading font-bold">Everything You Need</h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
            Built with modern technologies and best practices for a seamless gym management experience.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="group rounded-xl border border-border p-6 bg-card hover:border-primary/40 hover:shadow-glow transition-all duration-300 animate-fade-in">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-heading font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 pb-20">
        <div className="rounded-2xl gradient-primary p-10 md:p-16 text-center">
          <h2 className="text-2xl md:text-4xl font-heading font-bold text-primary-foreground">Ready to Get Started?</h2>
          <p className="text-primary-foreground/80 mt-3 max-w-lg mx-auto">
            Join GymPro today and experience the easiest way to manage your gym, members, and workouts.
          </p>
          <Button size="lg" variant="secondary" className="mt-8 text-base px-8" asChild>
            <Link to="/signup">Create Free Account <ArrowRight className="h-4 w-4 ml-2" /></Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded gradient-primary flex items-center justify-center">
              <Dumbbell className="h-3 w-3 text-primary-foreground" />
            </div>
            <span className="font-heading font-semibold text-sm">GymPro</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2026 GymPro. Built for academic purposes.</p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link to="/login" className="hover:text-primary transition-colors">Sign In</Link>
            <Link to="/signup" className="hover:text-primary transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
