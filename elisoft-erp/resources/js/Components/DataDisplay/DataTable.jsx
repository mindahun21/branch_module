import React from "react";
import {
    flexRender,
    getCoreRowModel,
    getPaginationRowModel,
    useReactTable,
} from "@tanstack/react-table";
import {
    MdChevronLeft,
    MdChevronRight,
    MdFilterList,
    MdFileDownload,
} from "react-icons/md";

export default function DataTable({ 
    columns, 
    data, 
    title, 
    description, 
    actions,
    manualPagination = false,
    pageCount,
    pagination: externalPagination,
    onPaginationChange,
    filtersContent,
    noCardTitle = false,
}) {
    const [showFilters, setShowFilters] = React.useState(false);
    const [internalPagination, setInternalPagination] = React.useState({
        pageIndex: 0,
        pageSize: 10,
    });

    // Use external pagination if provided (for server-side), otherwise use internal
    const pagination = externalPagination ?? internalPagination;
    const handlePaginationChange = onPaginationChange ?? setInternalPagination;
    
    const table = useReactTable({
        data: data ?? [],
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        manualPagination,
        pageCount,
        onPaginationChange: handlePaginationChange,
        state: {
            pagination,
        },
    });

    return (
        <div className="space-y-4">
            {/* Table Header Section */}
            {(title || description || actions) && (
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
                    <div>
                        {title && (
                            <h2 className="text-xl font-bold text-gray-800 tracking-tight">
                                {title}
                            </h2>
                        )}
                        {description && (
                            <p className="text-sm text-gray-500 mt-0.5">
                                {description}
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-3">{actions}</div>
                </div>
            )}

            {/* Table Container */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-visible">
                {/* Table Utility Bar */}
                <div className="p-4 border-b border-gray-50 flex flex-wrap items-center justify-between bg-gray-50/30 gap-4 rounded-t-xl">
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium border rounded-md transition-all duration-200 ${
                                showFilters 
                                ? "bg-[#2d6a7f] text-white border-[#2d6a7f] shadow-md shadow-[#2d6a7f]/20" 
                                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                            }`}
                        >
                            <MdFilterList size={18} />
                            Filters
                        </button>
                        <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors">
                            <MdFileDownload size={18} />
                            Export
                        </button>
                    </div>

                    <div className="flex items-center gap-4">
                        <select
                            value={table.getState().pagination.pageSize}
                            onChange={(e) => {
                                table.setPageSize(Number(e.target.value));
                            }}
                            className="bg-white border border-gray-200 rounded px-2 py-1.5 text-xs text-gray-600 focus:ring-[#2d6a7f] focus:border-[#2d6a7f] shadow-sm transition-all"
                        >
                            {[5, 10, 20, 30, 40, 50].map((pageSize) => (
                                <option key={pageSize} value={pageSize}>
                                    Show {pageSize}
                                </option>
                            ))}
                        </select>

                        <span className="text-xs font-medium text-gray-400">
                            Showing {table.getRowModel().rows.length} of{" "}
                            {data.length} results
                        </span>
                    </div>
                </div>

                {/* Filter Panel */}
                {showFilters && filtersContent && (
                    <div className="p-4 bg-white border-b border-gray-100 shadow-inner animate-in fade-in slide-in-from-top-2 duration-300">
                        {filtersContent}
                    </div>
                )}

                {/* The Actual Table */}
                <div className="overflow-visible">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr
                                    key={headerGroup.id}
                                    className="bg-[#DEF1FF] border-b border-gray-100 sticky top-0 z-20"
                                >
                                    {headerGroup.headers.map((header) => (
                                        <th
                                            key={header.id}
                                            className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider bg-[#DEF1FF] sticky top-0 z-20"
                                        >
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                      header.column.columnDef
                                                          .header,
                                                      header.getContext(),
                                                  )}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {table.getRowModel().rows.map((row) => (
                                <tr
                                    key={row.id}
                                    className="hover:bg-[#DEF1FF] transition-all duration-200 group"
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <td key={cell.id} className="px-6 py-2">
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext(),
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                            {data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={columns.length}
                                        className="px-6 py-12 text-center text-gray-500 italic"
                                    >
                                        No data available to display.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                <div className="p-4 bg-gray-50/30 border-t border-gray-50 flex items-center justify-center rounded-b-xl">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                            className="p-1.5 rounded-md border border-gray-200 bg-white text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:hover:bg-white transition-all shadow-sm"
                        >
                            <MdChevronLeft size={20} />
                        </button>

                        <div className="flex gap-1 items-center">
                            <span className="text-sm font-medium text-gray-700">Page</span>
                            <span className="w-8 h-8 flex items-center justify-center rounded bg-[#2d6a7f]/10 text-[#2d6a7f] text-sm font-bold mx-1">
                                {table.getState().pagination.pageIndex + 1}
                            </span>
                            <span className="text-sm font-medium text-gray-400">of {table.getPageCount()}</span>
                        </div>

                        <button
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                            className="p-1.5 rounded-md border border-gray-200 bg-white text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:hover:bg-white transition-all shadow-sm"
                        >
                            <MdChevronRight size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
