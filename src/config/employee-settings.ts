import {
  Users,
  UserCheck,
  UserX,
} from "lucide-react";

export type StatItem = {
  title: string;
  value: number;
  icon: any;
};

export const statsData: StatItem[] = [
  {
    title: "Total Employees",
    value: 24,
    icon: Users,
  },
  {
    title: "Active Employees",
    value: 24,
  icon: UserCheck,
    
},
  {
    title: "Inactive Employees",
    value: 24,
      icon: UserX,
  
  },
];

export const employeesData = [
    {
        sl: 1,
        employeeName: "Anna Müller",
        phone: "+493012345678",
        email: "anna.mueller@beispiel.de",
        role: "Manager",
        branch: {
            currentlyAssign: 43,
            outForDelivery: 23,
            ongoingOrder: 1,
        },
        status: true,
    },
    // Add 6 more similar objects to make a total of 7
    {
        sl: 2,
        employeeName: "Anna Müller",
        phone: "+493012345678",
        email: "anna.mueller@beispiel.de",
        role: "Manager",
        branch: {
            currentlyAssign: 43,
            outForDelivery: 23,
            ongoingOrder: 1,
        },
        status: true,
    },
    {
        sl: 3,
        employeeName: "Anna Müller",
        phone: "+493012345678",
        email: "anna.mueller@beispiel.de",
        role: "Manager",
        branch: {
            currentlyAssign: 43,
            outForDelivery: 23,
            ongoingOrder: 1,
        },
        status: true,
    },
    {
        sl: 4,
        employeeName: "Anna Müller",
        phone: "+493012345678",
        email: "anna.mueller@beispiel.de",
        role: "Manager",
        branch: {
            currentlyAssign: 43,
            outForDelivery: 23,
            ongoingOrder: 1,
        },
        status: true,
    },
    {
        sl: 5,
        employeeName: "Anna Müller",
        phone: "+493012345678",
        email: "anna.mueller@beispiel.de",
        role: "Manager",
        branch: {
            currentlyAssign: 43,
            outForDelivery: 23,
            ongoingOrder: 1,
        },
        status: true,
    },
    {
        sl: 6,
        employeeName: "Anna Müller",
        phone: "+493012345678",
        email: "anna.mueller@beispiel.de",
        role: "Manager",
        branch: {
            currentlyAssign: 43,
            outForDelivery: 23,
            ongoingOrder: 1,
        },
        status: true,
    },
    {
        sl: 7,
        employeeName: "Anna Müller",
        phone: "+493012345678",
        email: "anna.mueller@beispiel.de",
        role: "Manager",
        branch: {
            currentlyAssign: 43,
            outForDelivery: 23,
            ongoingOrder: 1,
        },
        status: true,
    },
];
