import { Form, Head, Link, router } from '@inertiajs/react';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface CategoryRow {
    id: string;
    name: string;
    description: string;
    count: number;
    status: string;
}

const inputClasses = 'h-11 rounded-lg bg-white';
const selectClasses =
    'border-input focus-visible:ring-ring h-11 w-full rounded-lg border bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

export default function AdminCategories({
    categories,
}: {
    categories: CategoryRow[];
}) {
    return (
        <>
            <Head title="Service categories" />
            <div className="flex flex-col gap-8">
                <PageHeader
                    title="Service categories"
                    description="Service categories customers browse by."
                    actions={
                        <Button variant="outline" asChild>
                            <Link href="/admin/workflow-templates">
                                Workflow templates
                            </Link>
                        </Button>
                    }
                />

                <section
                    aria-labelledby="categories-heading"
                    className="flex flex-col gap-3"
                >
                    <h2 id="categories-heading" className="font-semibold">
                        Service categories
                    </h2>

                    <Card className="py-0">
                        <CardContent className="px-5 py-5">
                            <Form
                                action="/admin/categories"
                                method="post"
                                disableWhileProcessing
                                className="grid gap-3 sm:grid-cols-[1fr_1.5fr_160px_auto] sm:items-end"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-1">
                                            <Label htmlFor="category-name">
                                                Name
                                            </Label>
                                            <Input
                                                id="category-name"
                                                name="name"
                                                required
                                                className={inputClasses}
                                            />
                                            {errors.name ? (
                                                <p
                                                    role="alert"
                                                    className="text-sm font-medium text-red-600"
                                                >
                                                    {errors.name}
                                                </p>
                                            ) : null}
                                        </div>
                                        <div className="grid gap-1">
                                            <Label htmlFor="category-description">
                                                Description
                                            </Label>
                                            <Input
                                                id="category-description"
                                                name="description"
                                                className={inputClasses}
                                            />
                                        </div>
                                        <div className="grid gap-1">
                                            <Label htmlFor="category-status">
                                                Status
                                            </Label>
                                            <select
                                                id="category-status"
                                                name="status"
                                                className={selectClasses}
                                            >
                                                <option value="active">
                                                    Active
                                                </option>
                                                <option value="inactive">
                                                    Inactive
                                                </option>
                                            </select>
                                        </div>
                                        <Button
                                            type="submit"
                                            variant="outline"
                                            disabled={processing}
                                        >
                                            Add category
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </CardContent>
                    </Card>

                    <Card className="overflow-hidden py-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[680px] text-left text-sm">
                                <thead>
                                    <tr className="border-b text-xs tracking-wide text-muted-foreground uppercase">
                                        <th
                                            scope="col"
                                            className="px-5 py-3 font-semibold"
                                        >
                                            Category
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 font-semibold"
                                        >
                                            Description
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 font-semibold"
                                        >
                                            Listings
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 font-semibold"
                                        >
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categories.map((category) => (
                                        <tr
                                            key={category.id}
                                            className="border-b last:border-0"
                                        >
                                            <th
                                                scope="row"
                                                className="px-5 py-3.5 font-medium"
                                            >
                                                {category.name}
                                            </th>
                                            <td className="px-5 py-3.5 text-pretty text-muted-foreground">
                                                {category.description}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                {category.count}
                                            </td>
                                            <td className="flex items-center gap-2 px-5 py-3.5">
                                                <StatusBadge
                                                    status={
                                                        category.status ===
                                                        'active'
                                                            ? 'approved'
                                                            : 'suspended'
                                                    }
                                                    label={
                                                        category.status ===
                                                        'active'
                                                            ? 'Active'
                                                            : 'Inactive'
                                                    }
                                                />
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() =>
                                                        router.patch(
                                                            `/admin/categories/${category.id}`,
                                                            {
                                                                status:
                                                                    category.status ===
                                                                    'active'
                                                                        ? 'inactive'
                                                                        : 'active',
                                                            },
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        )
                                                    }
                                                >
                                                    {category.status ===
                                                    'active'
                                                        ? 'Deactivate'
                                                        : 'Activate'}
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </section>
            </div>
        </>
    );
}
