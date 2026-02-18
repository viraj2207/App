import { useEffect, useState } from 'react';
import { client } from '@/lib/api';
import Layout from '@/components/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Building2,
  Search,
  ExternalLink,
  MapPin,
  Briefcase,
  IndianRupee,
  GraduationCap,
  Calendar,
} from 'lucide-react';

interface Company {
  id: number;
  name: string;
  logo_url: string;
  industry: string;
  visit_date: string;
  roles_offered: string;
  package_lpa: string;
  eligibility: string;
  status: string;
  website: string;
  description: string;
}

const COMPANIES_BG = 'https://mgx-backend-cdn.metadl.com/generate/images/601106/2026-02-16/93f56a7d-2332-479a-ae76-87c2b6aa01aa.png';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filtered, setFiltered] = useState<Company[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCompanies();
  }, []);

  useEffect(() => {
    filterCompanies();
  }, [search, statusFilter, industryFilter, companies]);

  const loadCompanies = async () => {
    try {
      const res = await client.entities.companies.query({ sort: 'visit_date', limit: 50 });
      setCompanies(res.data?.items || []);
    } catch (e) {
      console.error('Failed to load companies', e);
    } finally {
      setLoading(false);
    }
  };

  const filterCompanies = () => {
    let result = [...companies];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.industry?.toLowerCase().includes(q) ||
          c.roles_offered?.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'all') {
      result = result.filter((c) => c.status === statusFilter);
    }
    if (industryFilter !== 'all') {
      result = result.filter((c) => c.industry === industryFilter);
    }
    setFiltered(result);
  };

  const industries = [...new Set(companies.map((c) => c.industry).filter(Boolean))];

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'ongoing':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'completed':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl p-6 md:p-8">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-15"
            style={{ backgroundImage: `url(${COMPANIES_BG})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 to-indigo-700/90 rounded-2xl" />
          <div className="relative z-10">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Building2 className="w-8 h-8" />
              Company Tracker
            </h1>
            <p className="text-blue-100">
              Track all companies visiting your campus. Stay updated on visit dates, roles, and eligibility.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search companies, roles, industry..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-44">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="ongoing">Ongoing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={industryFilter} onValueChange={setIndustryFilter}>
            <SelectTrigger className="w-full md:w-44">
              <SelectValue placeholder="Industry" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Industries</SelectItem>
              {industries.map((ind) => (
                <SelectItem key={ind} value={ind}>
                  {ind}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Results count */}
        <p className="text-sm text-slate-500">
          Showing {filtered.length} of {companies.length} companies
        </p>

        {/* Companies Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-48 bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No companies found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((company) => (
              <Card
                key={company.id}
                className="border-slate-200 hover:shadow-md transition-all duration-300 hover:border-indigo-200"
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-indigo-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-lg">{company.name}</h3>
                        <p className="text-xs text-slate-500">{company.industry}</p>
                      </div>
                    </div>
                    <Badge className={`${getStatusStyle(company.status)} text-xs`}>
                      {company.status}
                    </Badge>
                  </div>

                  <p className="text-sm text-slate-600 mb-4 line-clamp-2">{company.description}</p>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {company.visit_date
                          ? new Date(company.visit_date).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : 'TBD'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <IndianRupee className="w-3.5 h-3.5 text-slate-400" />
                      <span>{company.package_lpa || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{company.roles_offered || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{company.eligibility || 'All'}</span>
                    </div>
                  </div>

                  {company.website && (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Visit Careers Page
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}