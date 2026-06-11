import { useState, useEffect, useCallback } from "react";
import {
  DollarSign,
  PlusCircle,
  Trash2,
  FileText,
  BarChart2,
  Filter,
  Download,
  Calendar,
  Tag,
  CheckCircle2,
  CircleDollarSign,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BudgetCategory, BudgetExpense } from "@/types/schema";
import {
  saveBudgetCategory,
  getBudgetCategoriesByProjectId,
  deleteBudgetCategory,
  saveBudgetExpense,
  getBudgetExpensesByProjectId,
  deleteBudgetExpense,
} from "@/lib/db";
import { useToast } from "@/components/ui/use-toast";

interface BudgetTrackerProps {
  projectId: string;
  projectName: string;
}

// Update amount display formatting function to handle Rupees
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0, // No decimal places for Rupees
  }).format(amount);
};

const BudgetTracker = ({ projectId, projectName }: BudgetTrackerProps) => {
  const [categories, setCategories] = useState<BudgetCategory[]>([]);
  const [expenses, setExpenses] = useState<BudgetExpense[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [newCategoryDialogOpen, setNewCategoryDialogOpen] = useState(false);
  const [newExpenseDialogOpen, setNewExpenseDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("summary");
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const { toast } = useToast();

  // Indian payment methods
  const paymentMethods = [
    { value: "cash", label: "Cash" },
    { value: "upi", label: "UPI" },
    { value: "netbanking", label: "Net Banking" },
    { value: "creditcard", label: "Credit Card" },
    { value: "debitcard", label: "Debit Card" },
    { value: "cheque", label: "Cheque" },
    { value: "other", label: "Other" },
  ];

  // Form states
  const [newCategory, setNewCategory] = useState<Partial<BudgetCategory>>({
    name: "",
    plannedAmount: 0,
    description: "",
  });

  const [newExpense, setNewExpense] = useState<Partial<BudgetExpense>>({
    categoryId: "",
    amount: 0,
    description: "",
    date: new Date().toISOString().split("T")[0],
    vendor: "",
    paymentMethod: "upi", // Default to UPI instead of cash
    approved: false,
  });

  const loadBudgetData = useCallback(async () => {
    try {
      const categoriesData = await getBudgetCategoriesByProjectId(projectId);
      setCategories(categoriesData);

      const expensesData = await getBudgetExpensesByProjectId(projectId);
      setExpenses(expensesData);

      // If we have categories but no selection, select the first one
      if (categoriesData.length > 0 && !selectedCategory) {
        setSelectedCategory(categoriesData[0].id);
      }
    } catch (error) {
      console.error("Error loading budget data:", error);
      toast({
        title: "Error",
        description: "Failed to load budget data",
        variant: "destructive",
      });
    }
  }, [projectId, selectedCategory, toast]);

  useEffect(() => {
    loadBudgetData();
  }, [loadBudgetData]);

  const handleAddCategory = async () => {
    try {
      if (!newCategory.name || !newCategory.plannedAmount) {
        toast({
          title: "Missing Information",
          description: "Please provide a name and budget amount",
          variant: "destructive",
        });
        return;
      }

      const categoryId = await saveBudgetCategory(newCategory, projectId);

      const savedCategory = {
        ...newCategory,
        id: categoryId,
        projectId,
      } as BudgetCategory;

      setCategories([...categories, savedCategory]);

      // Reset form and close dialog
      setNewCategory({
        name: "",
        plannedAmount: 0,
        description: "",
      });
      setNewCategoryDialogOpen(false);

      toast({
        title: "Category Added",
        description: `${newCategory.name} has been added to your budget`,
      });

      // If this is the first category, select it
      if (categories.length === 0) {
        setSelectedCategory(categoryId);
      }
    } catch (error) {
      console.error("Error adding category:", error);
      toast({
        title: "Error",
        description: "Failed to add budget category",
        variant: "destructive",
      });
    }
  };

  const handleAddExpense = async () => {
    try {
      if (
        !newExpense.categoryId ||
        !newExpense.amount ||
        !newExpense.description ||
        !newExpense.date
      ) {
        toast({
          title: "Missing Information",
          description: "Please fill in all required fields",
          variant: "destructive",
        });
        return;
      }

      const expenseId = await saveBudgetExpense(newExpense, projectId);

      const savedExpense = {
        ...newExpense,
        id: expenseId,
        projectId,
      } as BudgetExpense;

      setExpenses([...expenses, savedExpense]);

      // Reset form and close dialog
      setNewExpense({
        categoryId: newExpense.categoryId, // Keep the selected category
        amount: 0,
        description: "",
        date: new Date().toISOString().split("T")[0],
        vendor: "",
        paymentMethod: "upi", // Default to UPI
        approved: false,
      });
      setNewExpenseDialogOpen(false);

      toast({
        title: "Expense Recorded",
        description: `${formatCurrency(newExpense.amount)} expense has been recorded`,
      });
    } catch (error) {
      console.error("Error adding expense:", error);
      toast({
        title: "Error",
        description: "Failed to record expense",
        variant: "destructive",
      });
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this category? All associated expenses will be orphaned.",
      )
    ) {
      return;
    }

    try {
      await deleteBudgetCategory(categoryId);
      setCategories(categories.filter((c) => c.id !== categoryId));

      toast({
        title: "Category Deleted",
        description: "Budget category has been removed",
      });

      // If the deleted category was selected, select another one if available
      if (selectedCategory === categoryId) {
        const remainingCategories = categories.filter(
          (c) => c.id !== categoryId,
        );
        setSelectedCategory(
          remainingCategories.length > 0 ? remainingCategories[0].id : null,
        );
      }
    } catch (error) {
      console.error("Error deleting category:", error);
      toast({
        title: "Error",
        description: "Failed to delete category",
        variant: "destructive",
      });
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    try {
      await deleteBudgetExpense(expenseId);
      setExpenses(expenses.filter((e) => e.id !== expenseId));

      toast({
        title: "Expense Deleted",
        description: "Expense has been removed",
      });
    } catch (error) {
      console.error("Error deleting expense:", error);
      toast({
        title: "Error",
        description: "Failed to delete expense",
        variant: "destructive",
      });
    }
  };

  // Calculate summary data
  const totalBudget = categories.reduce(
    (sum, category) => sum + category.plannedAmount,
    0,
  );
  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0,
  );
  const remainingBudget = totalBudget - totalExpenses;
  const budgetProgress =
    totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;

  // Get expenses for a specific category
  const getExpensesForCategory = (categoryId: string) => {
    return expenses.filter((expense) => expense.categoryId === categoryId);
  };

  // Calculate remaining budget for a category
  const getCategoryRemainingBudget = (category: BudgetCategory) => {
    const categoryExpenses = getExpensesForCategory(category.id);
    const totalCategoryExpense = categoryExpenses.reduce(
      (sum, expense) => sum + expense.amount,
      0,
    );
    return category.plannedAmount - totalCategoryExpense;
  };

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <header className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-display font-semibold text-foreground tracking-tight">
              Budget Tracker
            </h1>
            <p className="text-muted-foreground text-xs mt-0.5">
              Expenses for{" "}
              <span className="text-foreground/70 font-medium">
                {projectName}
              </span>
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setNewCategoryDialogOpen(true)}
              size="sm"
              className="flex-1 sm:flex-none"
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">New</span> Category
            </Button>
            <Button
              onClick={() => setNewExpenseDialogOpen(true)}
              className="gold-gradient text-background hover:opacity-90 flex-1 sm:flex-none"
              size="sm"
              disabled={categories.length === 0}
            >
              <DollarSign className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Record</span> Expense
            </Button>
          </div>
        </div>
      </header>

      <Tabs
        defaultValue="summary"
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="mb-6">
          <TabsTrigger value="summary" className="flex items-center gap-1">
            <BarChart2 className="h-4 w-4" />
            Summary
          </TabsTrigger>
          <TabsTrigger value="expenses" className="flex items-center gap-1">
            <FileText className="h-4 w-4" />
            Expenses List
          </TabsTrigger>
          <TabsTrigger value="categories" className="flex items-center gap-1">
            <Tag className="h-4 w-4" />
            Categories
          </TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="mt-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Budget
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {formatCurrency(totalBudget)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Across {categories.length} categories
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Expenses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {formatCurrency(totalExpenses)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {expenses.length} expenses recorded
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Remaining Budget
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className={`text-3xl font-bold ${remainingBudget < 0 ? "text-destructive" : ""}`}
                >
                  {formatCurrency(remainingBudget)}
                </div>
                <div className="mt-2 w-full bg-secondary h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${budgetProgress > 90 ? "bg-destructive" : "bg-primary"}`}
                    style={{ width: `${Math.min(budgetProgress, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {budgetProgress.toFixed(1)}% of total budget used
                </p>
              </CardContent>
            </Card>
          </div>

          <h2 className="text-xl font-semibold mb-4">Budget by Category</h2>
          {categories.length > 0 ? (
            <div className="grid gap-4">
              {categories.map((category) => {
                const categoryExpenses = getExpensesForCategory(category.id);
                const totalCategoryExpense = categoryExpenses.reduce(
                  (sum, expense) => sum + expense.amount,
                  0,
                );
                const categoryProgress =
                  (totalCategoryExpense / category.plannedAmount) * 100;
                const remaining = category.plannedAmount - totalCategoryExpense;

                return (
                  <Card key={category.id} className="overflow-hidden">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-lg">{category.name}</h3>
                        <div className="text-sm text-muted-foreground">
                          {categoryExpenses.length} expenses
                        </div>
                      </div>

                      <div className="grid md:grid-cols-3 gap-4 mb-3">
                        <div>
                          <div className="text-sm text-muted-foreground mb-1">
                            Budget
                          </div>
                          <div className="font-semibold">
                            {formatCurrency(category.plannedAmount)}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground mb-1">
                            Spent
                          </div>
                          <div className="font-semibold">
                            {formatCurrency(totalCategoryExpense)}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground mb-1">
                            Remaining
                          </div>
                          <div
                            className={`font-semibold ${remaining < 0 ? "text-destructive" : ""}`}
                          >
                            {formatCurrency(remaining)}
                          </div>
                        </div>
                      </div>

                      <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${categoryProgress > 90 ? "bg-destructive" : "bg-primary"}`}
                          style={{
                            width: `${Math.min(categoryProgress, 100)}%`,
                          }}
                        ></div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {categoryProgress.toFixed(1)}% of category budget used
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <CircleDollarSign className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Budget Categories</h3>
              <p className="text-muted-foreground mb-4">
                Create budget categories to start tracking your production
                expenses.
              </p>
              <Button onClick={() => setNewCategoryDialogOpen(true)}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Create First Category
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="expenses">
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">All Expenses</h2>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  className="flex items-center gap-2"
                  onClick={() => {
                    /* Export functionality would go here */
                  }}
                >
                  <Download className="h-4 w-4" />
                  Export
                </Button>
                <Button
                  onClick={() => setNewExpenseDialogOpen(true)}
                  className="gold-gradient text-background hover:opacity-90"
                  disabled={categories.length === 0}
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Record Expense
                </Button>
              </div>
            </div>

            {/* Filter Section */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex-1 min-w-[200px]">
                    <Label
                      htmlFor="filterCategory"
                      className="mb-2 block text-sm"
                    >
                      Filter by Category
                    </Label>
                    <Select
                      value={selectedCategory || ""}
                      onValueChange={(value) =>
                        setSelectedCategory(value === "all" ? null : value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Additional filters could be added here */}
                </div>
              </CardContent>
            </Card>

            {/* Expenses Table */}
            {expenses.length > 0 ? (
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Vendor</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {expenses
                        .filter(
                          (expense) =>
                            !selectedCategory ||
                            expense.categoryId === selectedCategory,
                        )
                        .sort(
                          (a, b) =>
                            new Date(b.date).getTime() -
                            new Date(a.date).getTime(),
                        )
                        .map((expense) => {
                          const category = categories.find(
                            (c) => c.id === expense.categoryId,
                          );
                          return (
                            <TableRow key={expense.id}>
                              <TableCell className="font-medium">
                                {new Date(expense.date).toLocaleDateString(
                                  "en-IN",
                                )}
                              </TableCell>
                              <TableCell>
                                {category?.name || (
                                  <span className="text-muted-foreground italic">
                                    Unknown
                                  </span>
                                )}
                              </TableCell>
                              <TableCell>{expense.description}</TableCell>
                              <TableCell>
                                {expense.vendor || (
                                  <span className="text-muted-foreground italic">
                                    —
                                  </span>
                                )}
                              </TableCell>
                              <TableCell className="text-right font-semibold">
                                {formatCurrency(expense.amount)}
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    handleDeleteExpense(expense.id)
                                  }
                                  className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ) : (
              <Card className="p-8 text-center">
                <DollarSign className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  No Expenses Recorded
                </h3>
                <p className="text-muted-foreground mb-4">
                  Start tracking your production expenses by recording your
                  first expense.
                </p>
                <Button
                  onClick={() => setNewExpenseDialogOpen(true)}
                  disabled={categories.length === 0}
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Record First Expense
                </Button>
                {categories.length === 0 && (
                  <p className="text-sm text-muted-foreground mt-4">
                    You need to create a budget category before recording
                    expenses.
                  </p>
                )}
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="categories">
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Budget Categories</h2>
              <Button onClick={() => setNewCategoryDialogOpen(true)}>
                <PlusCircle className="h-4 w-4 mr-2" />
                New Category
              </Button>
            </div>

            {categories.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {categories.map((category) => {
                  const categoryExpenses = getExpensesForCategory(category.id);
                  const totalCategoryExpense = categoryExpenses.reduce(
                    (sum, expense) => sum + expense.amount,
                    0,
                  );
                  const categoryProgress =
                    (totalCategoryExpense / category.plannedAmount) * 100;
                  const remaining =
                    category.plannedAmount - totalCategoryExpense;

                  return (
                    <Card key={category.id}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle>{category.name}</CardTitle>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteCategory(category.id)}
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        {category.description && (
                          <CardDescription className="mt-1">
                            {category.description}
                          </CardDescription>
                        )}
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4 mb-3">
                          <div>
                            <div className="text-sm text-muted-foreground mb-1">
                              Planned Budget
                            </div>
                            <div className="text-lg font-semibold">
                              {formatCurrency(category.plannedAmount)}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground mb-1">
                              Remaining
                            </div>
                            <div
                              className={`text-lg font-semibold ${remaining < 0 ? "text-destructive" : ""}`}
                            >
                              {formatCurrency(remaining)}
                            </div>
                          </div>
                        </div>

                        <div className="w-full bg-secondary h-2 rounded-full overflow-hidden mb-2">
                          <div
                            className={`h-full ${categoryProgress > 90 ? "bg-destructive" : "bg-primary"}`}
                            style={{
                              width: `${Math.min(categoryProgress, 100)}%`,
                            }}
                          ></div>
                        </div>

                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{categoryProgress.toFixed(1)}% used</span>
                          <span>{categoryExpenses.length} expenses</span>
                        </div>

                        {/* Recent expenses in this category */}
                        {categoryExpenses.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-border">
                            <h4 className="text-sm font-medium mb-2">
                              Recent Expenses
                            </h4>
                            <div className="space-y-2 max-h-[180px] overflow-y-auto pr-2">
                              {categoryExpenses
                                .sort(
                                  (a, b) =>
                                    new Date(b.date).getTime() -
                                    new Date(a.date).getTime(),
                                )
                                .slice(0, 3)
                                .map((expense) => (
                                  <div
                                    key={expense.id}
                                    className="flex justify-between items-center text-sm"
                                  >
                                    <div className="flex-1 truncate">
                                      <span className="text-muted-foreground mr-2">
                                        {new Date(
                                          expense.date,
                                        ).toLocaleDateString("en-IN", {
                                          month: "short",
                                          day: "numeric",
                                        })}
                                        :
                                      </span>
                                      {expense.description}
                                    </div>
                                    <div className="font-medium">
                                      {formatCurrency(expense.amount)}
                                    </div>
                                  </div>
                                ))}
                              {categoryExpenses.length > 3 && (
                                <div className="text-xs text-muted-foreground text-center mt-2">
                                  +{categoryExpenses.length - 3} more expenses
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </CardContent>
                      <CardFooter className="pt-0">
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => {
                            setNewExpense({
                              ...newExpense,
                              categoryId: category.id,
                            });
                            setNewExpenseDialogOpen(true);
                          }}
                        >
                          <PlusCircle className="h-3.5 w-3.5 mr-2" />
                          Add Expense to {category.name}
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <CircleDollarSign className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  No Budget Categories
                </h3>
                <p className="text-muted-foreground mb-4">
                  Create budget categories to organize your production expenses
                  by department or type.
                </p>
                <Button onClick={() => setNewCategoryDialogOpen(true)}>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Create First Category
                </Button>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Category Dialog */}
      <Dialog
        open={newCategoryDialogOpen}
        onOpenChange={setNewCategoryDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Budget Category</DialogTitle>
            <DialogDescription>
              Add a new budget category to track different types of expenses.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="categoryName">Category Name</Label>
              <Input
                id="categoryName"
                placeholder="e.g. Camera Rental, Artists, Catering, Location"
                value={newCategory.name}
                onChange={(e) =>
                  setNewCategory({ ...newCategory, name: e.target.value })
                }
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="categoryBudget">Planned Budget (₹)</Label>
              <Input
                id="categoryBudget"
                type="number"
                placeholder="0"
                value={newCategory.plannedAmount}
                onChange={(e) =>
                  setNewCategory({
                    ...newCategory,
                    plannedAmount: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="categoryDescription">
                Description (Optional)
              </Label>
              <Textarea
                id="categoryDescription"
                placeholder="Add details about this budget category"
                value={newCategory.description || ""}
                onChange={(e) =>
                  setNewCategory({
                    ...newCategory,
                    description: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setNewCategoryDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleAddCategory}>Add Category</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Expense Dialog */}
      <Dialog
        open={newExpenseDialogOpen}
        onOpenChange={setNewExpenseDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record New Expense</DialogTitle>
            <DialogDescription>
              Add details about a new expense to track your spending.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="expenseCategory">Category</Label>
              <Select
                value={newExpense.categoryId || ""}
                onValueChange={(value) =>
                  setNewExpense({ ...newExpense, categoryId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="expenseAmount">Amount (₹)</Label>
              <Input
                id="expenseAmount"
                type="number"
                placeholder="0"
                value={newExpense.amount || ""}
                onChange={(e) =>
                  setNewExpense({
                    ...newExpense,
                    amount: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="expenseDescription">Description</Label>
              <Textarea
                id="expenseDescription"
                placeholder="What is this expense for?"
                value={newExpense.description || ""}
                onChange={(e) =>
                  setNewExpense({ ...newExpense, description: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="expenseDate">Date</Label>
                <Input
                  id="expenseDate"
                  type="date"
                  value={newExpense.date}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, date: e.target.value })
                  }
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="expenseVendor">
                  Vendor/Supplier (Optional)
                </Label>
                <Input
                  id="expenseVendor"
                  placeholder="Who was paid"
                  value={newExpense.vendor || ""}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, vendor: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="expensePaymentMethod">Payment Method</Label>
              <Select
                value={newExpense.paymentMethod || "upi"}
                onValueChange={(value) =>
                  setNewExpense({ ...newExpense, paymentMethod: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((method) => (
                    <SelectItem key={method.value} value={method.value}>
                      {method.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setNewExpenseDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleAddExpense}>Save Expense</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BudgetTracker;
