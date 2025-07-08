import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, Eye, TrendingUp, Users } from "lucide-react";
import React from "react";

const Views = () => {
  const viewStats = [
    {
      title: "Total Views",
      value: "125,439",
      change: "+15%",
      icon: Eye,
      color: "text-blue-600",
    },
    {
      title: "Unique Visitors",
      value: "45,231",
      change: "+8%",
      icon: Users,
      color: "text-green-600",
    },
    {
      title: "Avg. Session",
      value: "4m 32s",
      change: "+12%",
      icon: Clock,
      color: "text-purple-600",
    },
    {
      title: "Growth Rate",
      value: "23.5%",
      change: "+2.1%",
      icon: TrendingUp,
      color: "text-orange-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      {/* <div className="flex items-center space-x-2 text-sm text-gray-600">
				<span>Admin</span>
				<span>/</span>
				<span className="text-gray-900 font-medium">Views</span>
			</div> */}

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Views Analytics</h1>
          <p className="text-gray-600 mt-1">
            Monitor your platform's traffic and engagement metrics.
          </p>
        </div>
        <Button>
          <Eye className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {viewStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                  <p className="text-sm text-green-600 mt-1">
                    {stat.change} from last month
                  </p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Views Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-500">Chart Component Will Be Added Here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Views;
