import React, { useState, useCallback, useEffect } from "react";
import { colors } from "../common/Colors";
import { FiTrash2 } from "react-icons/fi";
import API, { URL_PATH } from "../common/API";
import { toast, ToastContainer } from "react-toastify";
import { BASE_URL, FILE_BASE_URL } from "../common/API";
import { supabase } from "../common/supabase";

type Category = {
  _id: string;
  name: string;
  isActive: boolean;
};

type Dish = {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  video: string;
  categoryId: string | { _id: string; name: string };
  isAvailable: boolean;
  isVeg: boolean;
};

type DishForm = {
  name: string;
  description: string;
  price: number | "";
  categoryId: string;
  image: File | null;
  video: File | null;
  isVeg: boolean | null;
};

const defaultImage = "/foodimage.jpg";

const MenuManagement: React.FC = () => {
  /* -------------------- STATES -------------------- */
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteDish, setDeleteDish] = useState<Dish | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [previewVideo, setPreviewVideo] = useState<string | null>(null);

  const [dishes, setDishes] = useState<Dish[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const [editingDishId, setEditingDishId] = useState<string | null>(null);

  const [selectedType, setSelectedType] = useState<"veg" | "nonveg" | null>(
    null,
  );
  const [selectedStatus, setSelectedStatus] = useState<
    "available" | "unavailable" | null
  >(null);

  const [currentPage, setCurrentPage] = useState(1);
  // const itemsPerPage = 10;
  /* -------------------- FILTER LOGIC -------------------- */

  const getCategoryId = (categoryId: any) => {
    if (!categoryId) return "";
    return typeof categoryId === "object" ? categoryId._id : categoryId;
  };

  // const filteredDishes = React.useMemo(() => {
  //   return dishes.filter((dish) => {
  //     const matchesCategory = selectedCategory
  //       ? getCategoryId(dish.categoryId) === selectedCategory
  //       : true;

  //     const matchesSearch = dish.name
  //       .toLowerCase()
  //       .includes(search.toLowerCase());

  //     const matchesType =
  //       selectedType === "veg"
  //         ? dish.isVeg === true
  //         : selectedType === "nonveg"
  //           ? dish.isVeg === false
  //           : true;

  //     const matchesStatus =
  //       selectedStatus === "available"
  //         ? dish.isAvailable === true
  //         : selectedStatus === "unavailable"
  //           ? dish.isAvailable === false
  //           : true;

  //     return matchesCategory && matchesSearch && matchesType && matchesStatus;
  //   });
  // }, [dishes, selectedCategory, search, selectedType, selectedStatus]);

  // const totalPages = Math.ceil(filteredDishes.length / itemsPerPage);

  // const paginatedDishes = filteredDishes.slice(
  //   (currentPage - 1) * itemsPerPage,
  //   currentPage * itemsPerPage,
  // );

  // useEffect(() => {
  //   setCurrentPage(1);
  // }, [selectedCategory, selectedType, selectedStatus, search]);

  /* -------------------- ACTIONS -------------------- */

  // const toggleAvailability = (id: number) => {
  //   setDishes((prev) =>
  //     prev.map((dish) =>
  //       dish.id === id ? { ...dish, available: !dish.available } : dish,
  //     ),
  //   );
  // };
  const handleDeleteDish = async () => {
    if (!deleteDish) return;

    try {
      await API("DELETE", URL_PATH.DeleteDish(deleteDish._id));

      setDishes((prev) => prev.filter((d) => d._id !== deleteDish._id));

      toast.success("Dish deleted successfully");
    } catch {
      toast.error("Failed to delete dish");
    } finally {
      setDeleteDish(null);
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newDish, setNewDish] = useState<DishForm>({
    name: "",
    description: "",
    price: "",
    categoryId: "",
    image: null,
    video: null,
    isVeg: null,
  });

  const handleSaveDish = async () => {
    if (
      !newDish.name ||
      !newDish.price ||
      !newDish.categoryId ||
      newDish.isVeg == null
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingDishId) {
        // 🔁 UPDATE
        const formData = new FormData();

        formData.append("name", newDish.name);
        formData.append("description", newDish.description);
        formData.append("price", newDish.price.toString());
        formData.append("categoryId", newDish.categoryId);
        formData.append("isVeg", String(newDish.isVeg));

        if (newDish.image instanceof File) {
          formData.append("image", newDish.image);
        }

        // if (newDish.video instanceof File) {
        //   formData.append("video", newDish.video);
        // }

        let videoUrl = "";

        if (newDish.video) {
          const file = newDish.video;

          const safeName = file.name.replace(/\s+/g, "-").toLowerCase();
          const fileName = `${Date.now()}-${safeName}`;

          const { error } = await supabase.storage
            .from("models")
            .upload(fileName, file);

          if (error) {
            toast.error("3D model upload failed");
            return;
          }

          videoUrl = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/models/${fileName}`;
        }

        if (videoUrl) {
          formData.append("video", videoUrl);
        }

        const res = await API(
          "PUT",
          URL_PATH.UpdateDish(editingDishId),
          formData,
        );

        setDishes((prev) =>
          prev.map((d) => (d._id === editingDishId ? res.data : d)),
        );

        toast.success("Dish updated successfully");
      } else {
        // ➕ CREATE
        const formData = new FormData();

        formData.append("name", newDish.name);
        formData.append("description", newDish.description);
        formData.append("price", newDish.price.toString());
        formData.append("categoryId", newDish.categoryId);
        formData.append("isVeg", String(newDish.isVeg));

        if (newDish.image) {
          formData.append("image", newDish.image);
        }

        let videoUrl = "";

        if (newDish.video) {
          const file = newDish.video;

          const safeName = file.name.replace(/\s+/g, "-").toLowerCase();
          const fileName = `${Date.now()}-${safeName}`;

          const { error } = await supabase.storage
            .from("models")
            .upload(fileName, file);

          if (error) {
            toast.error("3D model upload failed");
            return;
          }

          videoUrl = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/models/${fileName}`;
        }

        if (videoUrl) {
          formData.append("video", videoUrl);
        }

        const res = await API("POST", URL_PATH.Dishes, formData);

        setDishes((prev) => [res.data, ...prev]);

        toast.success("Dish created successfully");
      }

      setIsModalOpen(false);
      setEditingDishId(null);
      setNewDish({
        name: "",
        description: "",
        price: "",
        categoryId: "",
        image: null,
        video: null,
        isVeg: null,
      });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Operation failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (file: File) => {
    setNewDish((prev) => ({
      ...prev,
      image: file,
    }));
  };

  const handleVideoUpload = (file: File) => {
    setNewDish((prev) => ({
      ...prev,
      video: file,
    }));
  };

  // Add Category:
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      setCategoryError("Category name is required");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await API("POST", URL_PATH.Categories, {
        name: newCategoryName,
      });

      setCategories((prev) => [res.data, ...prev]);

      toast.success("Category created successfully");

      setNewCategoryName("");
      setCategoryError("");
      setIsCategoryModalOpen(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to create category");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!deleteId) return;

    try {
      await API("DELETE", URL_PATH.DeleteCategory(deleteId));

      // Remove category
      setCategories((prev) => prev.filter((cat) => cat._id !== deleteId));

      // 🔥 Remove related dishes from UI immediately
      setDishes((prev) =>
        prev.filter((dish) => getCategoryId(dish.categoryId) !== deleteId),
      );

      toast.success("Category and related dishes deleted");
      setSelectedCategory(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete category");
    } finally {
      setDeleteId(null);
    }
  };

  const toggleAvailability = async (id: string) => {
    try {
      const res = await API("PATCH", URL_PATH.ToggleDish(id));

      console.log("Toggle response:", res); // optional for debugging

      // 🔥 IMPORTANT: your API() already returns response.data
      if (!res || !res.data) {
        toast.error("Invalid response from server");
        return;
      }

      const updatedAvailability = res.data.isAvailable;

      setDishes((prev) =>
        prev.map((dish) =>
          dish._id === id
            ? { ...dish, isAvailable: updatedAvailability }
            : dish,
        ),
      );

      // toast.success("Availability updated");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update");
    }
  };
  ///////////////////////////////////////////////////////////////////////////

  // GET api to fetch Categories
  const fetchCategories = React.useCallback(async () => {
    try {
      setIsLoading(true);

      const res = await API("GET", URL_PATH.GetCategories);

      setCategories(res?.data || []);
    } catch (err: any) {
      toast.error(err?.message || "Failed to fetch categories");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchDishes = useCallback(async () => {
    try {
      const query = new URLSearchParams({
        page: String(currentPage),
        limit: "10",
        search: debouncedSearch || "",
        category: selectedCategory || "",
        type: selectedType || "",
        status: selectedStatus || "",
      }).toString();

      const res = await API("GET", `${URL_PATH.GetDishes}?${query}`);

      setDishes(res.data);
      setTotalPages(res.totalPages);
    } catch {
      toast.error("Failed to fetch dishes");
    }
  }, [
    currentPage,
    debouncedSearch,
    selectedCategory,
    selectedType,
    selectedStatus,
  ]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchDishes();
  }, [fetchDishes]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategory, selectedType, selectedStatus]);

  useEffect(() => {
    if (!newDish.image) return;

    const objectUrl = URL.createObjectURL(newDish.image);
    setPreviewImage(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [newDish.image]);

  useEffect(() => {
    if (!newDish.video) return;

    const objectUrl = URL.createObjectURL(newDish.video);
    setPreviewVideo(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [newDish.video]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);
  /* -------------------- UI -------------------- */

  return (
    <>
      <ToastContainer position="top-center" autoClose={3000} />
      <div
        className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6"
        style={{ backgroundColor: colors.background }}
      >
        {/* HEADER */}
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
          {/* LEFT SIDE */}
          <div>
            <h1
              className="text-2xl font-bold"
              style={{ color: colors.textPrimary }}
            >
              Menu Management
            </h1>
            <p style={{ color: colors.textSecondary }}>
              Manage dishes, categories & availability
            </p>
          </div>

          {/* RIGHT SIDE BUTTONS */}
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button
              onClick={() => setIsCategoryModalOpen(true)}
              className="w-full sm:w-auto px-5 py-2 rounded-3xl border text-white font-medium"
              style={{
                borderColor: colors.primary,
                color: colors.primary,
              }}
            >
              + Add Category
            </button>

            <button
              onClick={() => {
                setEditingDishId(null);
                setNewDish({
                  name: "",
                  description: "",
                  price: "",
                  categoryId: "",
                  image: null,
                  video: null,
                  isVeg: null,
                });
                setIsModalOpen(true);
              }}
              className="w-full sm:w-auto px-5 py-2 rounded-3xl border text-white font-medium"
              style={{ backgroundColor: colors.primary }}
            >
              + Add New Dish
            </button>
          </div>
        </div>

        {/* SEARCH + FILTER */}
        {/* SEARCH */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search dishes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 rounded-3xl border w-full sm:w-80"
            style={{ borderColor: colors.neutral[500] }}
          />
        </div>

        {/* CATEGORY FILTERS */}
        <div className="flex flex-wrap gap-4 mb-6 items-center">
          {/* CATEGORY DROPDOWN */}
          <div className="flex flex-wrap gap-8 mb-6 items-center">
            {/* CATEGORY */}
            <select
              value={selectedCategory || ""}
              onChange={(e) => setSelectedCategory(e.target.value || null)}
              className="px-4 py-2 rounded-3xl border"
              style={{
                backgroundColor: colors.white,
                color: colors.textPrimary,
                borderColor: colors.neutral[500],
              }}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {/* TYPE */}
            <select
              value={selectedType || ""}
              onChange={(e) =>
                setSelectedType(
                  e.target.value === "" ? null : (e.target.value as any),
                )
              }
              className="px-4 py-2 rounded-3xl border"
              style={{
                backgroundColor: colors.white,
                color: colors.textPrimary,
                borderColor: colors.neutral[500],
              }}
            >
              <option value="">All Types</option>
              <option value="veg">Veg</option>
              <option value="nonveg">Non-Veg</option>
            </select>

            {/* STATUS */}
            <select
              value={selectedStatus || ""}
              onChange={(e) =>
                setSelectedStatus(
                  e.target.value === "" ? null : (e.target.value as any),
                )
              }
              className="px-4 py-2 rounded-3xl border"
              style={{
                backgroundColor: colors.white,
                color: colors.textPrimary,
                borderColor: colors.neutral[500],
              }}
            >
              <option value="">All Status</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>

            {/* CLEAR ALL */}
            <button
              onClick={() => {
                setSelectedCategory(null);
                setSelectedType(null);
                setSelectedStatus(null);
                setSearch("");
              }}
              className="px-4 py-2 rounded-3xl text-white"
              style={{ backgroundColor: colors.danger }}
            >
              Clear All
            </button>
          </div>
        </div>

        {selectedCategory && (
          <div className="flex justify-end mb-6">
            <button
              onClick={() => setDeleteId(selectedCategory)}
              className="px-4 py-1 rounded-3xl text-sm border"
              style={{
                borderColor: colors.danger,
                color: colors.danger,
              }}
            >
              Delete Category
            </button>
          </div>
        )}

        {/* DISH LIST TABLE */}
        <div
          className="overflow-x-auto rounded-xl"
          style={{ backgroundColor: colors.card }}
        >
          <table className="w-full text-left">
            <thead style={{ backgroundColor: colors.cardSoft }}>
              <tr className="text-sm">
                <th className="p-4">SR.NO.</th>
                <th className="p-4">Icon</th>
                <th className="p-4">Name</th>
                {/* <th className="p-4">Category</th> */}
                <th className="p-4">Type</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {dishes.map((dish, index) => {
                //       const categoryName =
                // typeof dish.categoryId === "object"
                //   ? dish.categoryId.name
                //   : categories.find((c) => c._id === dish.categoryId)?.name || "-";

                return (
                  <tr
                    key={dish._id}
                    className="border-t"
                    style={{ borderColor: colors.neutral[300] }}
                  >
                    <td className="p-4 font-medium text-gray-500">
                      {(currentPage - 1) * 10 + index + 1}
                    </td>
                    {/* IMAGE */}
                    <td className="p-4">
                      <img
                        src={
                          dish.image
                            ? `${FILE_BASE_URL}${dish.image}`
                            : defaultImage
                        }
                        alt={dish.name}
                        className="w-12 h-12 rounded-full object-cover border border-gray-300 shadow-sm"
                        loading="lazy"
                      />
                    </td>

                    {/* NAME */}
                    <td className="p-4 font-medium">{dish.name}</td>

                    {/* CATEGORY */}
                    {/* <td className="p-4">
                      {dish.categoryId && typeof dish.categoryId === "object"
                        ? dish.categoryId.name
                        : categories.find((c) => c._id === dish.categoryId)
                            ?.name || "-"}
                    </td> */}

                    {/* FOOD TYPE */}
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-4 h-4 border-2 flex items-center justify-center ${
                            dish.isVeg ? "border-green-600" : "border-red-600"
                          }`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full ${
                              dish.isVeg ? "bg-green-600" : "bg-red-600"
                            }`}
                          />
                        </div>
                        <span className="text-sm">
                          {dish.isVeg ? "Veg" : "Non-Veg"}
                        </span>
                      </div>
                    </td>

                    {/* PRICE */}
                    <td className="p-4 text-green-600 font-semibold">
                      ₹{dish.price}
                    </td>

                    {/* STATUS TOGGLE */}
                    <td className="p-4">
                      <div
                        onClick={() => toggleAvailability(dish._id)}
                        className="w-11 h-5 flex items-center rounded-full p-1 cursor-pointer transition-all duration-300"
                        style={{
                          backgroundColor: dish.isAvailable
                            ? colors.success
                            : colors.neutral[400],
                        }}
                      >
                        <div
                          className="bg-white w-3 h-3 rounded-full shadow-md transition-all duration-300"
                          style={{
                            transform: dish.isAvailable
                              ? "translateX(24px)"
                              : "translateX(0px)",
                          }}
                        />
                      </div>
                    </td>

                    {/* ACTIONS */}
                    <td className="p-4">
                      <div className="flex gap-3 justify-center">
                        <button
                          onClick={() => {
                            const dishToEdit = dishes.find(
                              (d) => d._id === dish._id,
                            );
                            if (!dishToEdit) return;

                            setNewDish({
                              name: dishToEdit.name,
                              description: dishToEdit.description,
                              price: dishToEdit.price,
                              categoryId:
                                typeof dishToEdit.categoryId === "object"
                                  ? dishToEdit.categoryId._id
                                  : dishToEdit.categoryId || "",
                              image: null, // 🔥 important
                              video: null, // 🔥 important
                              isVeg: dishToEdit.isVeg,
                            });

                            setEditingDishId(dishToEdit._id);
                            setIsModalOpen(true);
                          }}
                          className="text-blue-600"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => setDeleteDish(dish)}
                          className="text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {dishes.length === 0 && (
            <div
              className="mt-10 text-center py-10 rounded-xl"
              style={{
                backgroundColor: colors.cardSoft,
                color: colors.textMuted,
              }}
            >
              No dishes found.
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-6">
            {/* Previous */}
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="px-3 py-1 rounded border"
              style={{
                borderColor: colors.neutral[400],
                opacity: currentPage === 1 ? 0.5 : 1,
              }}
            >
              Prev
            </button>

            {/* Page Numbers */}
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className="px-3 py-1 rounded"
                style={{
                  backgroundColor:
                    currentPage === i + 1 ? colors.primary : colors.cardSoft,
                  color:
                    currentPage === i + 1 ? colors.white : colors.textPrimary,
                }}
              >
                {i + 1}
              </button>
            ))}

            {/* Next */}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-3 py-1 rounded border"
              style={{
                borderColor: colors.neutral[400],
                opacity: currentPage === totalPages ? 0.5 : 1,
              }}
            >
              Next
            </button>
          </div>
        )}

        {/* {filteredDishes.length === 0 && (
          <div
            className="mt-10 text-center py-10 rounded-xl"
            style={{
              backgroundColor: colors.cardSoft,
              color: colors.textMuted,
            }}
          >
            No dishes found.
          </div>
        )} */}

        {isModalOpen && (
          <div className="fixed inset-0 bg-black/40 flex justify-center items-start sm:items-center z-50 overflow-y-auto p-4">
            <div
              className="w-full max-w-xl rounded-2xl p-4 sm:p-6 my-10"
              style={{
                backgroundColor: colors.card,
                boxShadow: colors.shadow,
              }}
            >
              <h2
                className="text-xl font-semibold mb-6"
                style={{ color: colors.textPrimary }}
              >
                {editingDishId ? "Update Dish" : "Add New Dish"}
              </h2>

              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Dish Name *"
                  value={newDish.name}
                  onChange={(e) =>
                    setNewDish({ ...newDish, name: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-3xl border placeholder-gray-400"
                  style={{
                    backgroundColor: colors.white,
                    color: colors.textPrimary,
                    borderColor: colors.neutral[700],
                  }}
                />

                <textarea
                  placeholder="Description"
                  value={newDish.description}
                  onChange={(e) =>
                    setNewDish({ ...newDish, description: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-3xl border placeholder-gray-400"
                  style={{
                    backgroundColor: colors.white,
                    color: colors.textPrimary,
                    borderColor: colors.neutral[700],
                  }}
                />

                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="Price *"
                  value={newDish.price}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "");
                    setNewDish({
                      ...newDish,
                      price: value === "" ? "" : Number(value),
                    });
                  }}
                  className="w-full px-4 py-2 rounded-3xl border"
                  style={{
                    backgroundColor: colors.white,
                    color: colors.textPrimary,
                    borderColor: colors.neutral[700],
                  }}
                />
                <select
                  value={newDish.categoryId}
                  onChange={(e) =>
                    setNewDish({ ...newDish, categoryId: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-3xl border"
                  style={{
                    backgroundColor: colors.white,
                    color: colors.textPrimary,
                    borderColor: colors.neutral[700],
                  }}
                >
                  <option value="">Select Category *</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <div className="mt-3">
                  <label className="block mb-2 font-medium">
                    Food Type <span className="text-red-500">*</span>
                  </label>

                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="foodType"
                        checked={newDish.isVeg === true}
                        onChange={() => setNewDish({ ...newDish, isVeg: true })}
                      />
                      Veg
                    </label>

                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="foodType"
                        checked={newDish.isVeg === false}
                        onChange={() =>
                          setNewDish({ ...newDish, isVeg: false })
                        }
                      />
                      Non-Veg
                    </label>
                  </div>
                </div>

                <div>
                  <label
                    className="block mt-2 mb-2 text-[20px] font-medium"
                    style={{ color: colors.textSecondary }}
                  >
                    Upload Image
                  </label>

                  <div
                    className="border-2 border-dashed p-4 sm:p-6 text-center rounded-2xl cursor-pointer hover:bg-gray-300 transition"
                    style={{ borderColor: colors.neutral[400] }}
                    onClick={() =>
                      document.getElementById("dishImageInput")?.click()
                    }
                  >
                    <p style={{ color: colors.textSecondary }}>
                      Click to upload image
                    </p>

                    <input
                      id="dishImageInput"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        // 🔥 Size validation
                        if (file.size > 3 * 1024 * 1024) {
                          toast.error("Image must be under 3MB");

                          // 🔥 Clear state
                          setNewDish((prev) => ({ ...prev, image: null }));
                          setPreviewImage(null);

                          // 🔥 Reset input so same file can be reselected
                          e.target.value = "";

                          return;
                        }

                        handleImageUpload(file);

                        // 🔥 Reset input for safety
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </div>
                </div>

                {newDish.image && (
                  <img
                    src={previewImage || ""}
                    alt="preview"
                    className="w-full h-32 sm:h-40 object-cover rounded-xl"
                  />
                )}

                <div>
                  <label
                    className="block mt-4 mb-2 text-[20px] font-medium"
                    style={{ color: colors.textSecondary }}
                  >
                    Upload Video
                  </label>

                  <div
                    className="border-2 border-dashed p-4 sm:p-6 text-center rounded-2xl cursor-pointer hover:bg-gray-300 transition"
                    style={{ borderColor: colors.neutral[400] }}
                    onClick={() =>
                      document.getElementById("dishVideoInput")?.click()
                    }
                  >
                    <p style={{ color: colors.textSecondary }}>
                      Click to upload video
                    </p>

                    <input
                      id="dishVideoInput"
                      type="file"
                      accept="video/mp4,.glb,model/gltf-binary"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        if (file.size === 0) {
                          toast.error("File is empty");
                          e.target.value = "";
                          return;
                        }

                        // Video → 5MB
                        if (
                          file.type.startsWith("video/") &&
                          file.size > 5 * 1024 * 1024
                        ) {
                          toast.error("Video must be under 5MB");
                          e.target.value = "";
                          return;
                        }

                        // GLB → 8MB
                        if (
                          file.name.endsWith(".glb") &&
                          file.size > 40 * 1024 * 1024
                        ) {
                          toast.error("3D model must be under 8MB");
                          e.target.value = "";
                          return;
                        }

                        handleVideoUpload(file);
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </div>
                </div>

                {newDish.video &&
                  (newDish.video.name.endsWith(".glb") ? (
                    <p className="text-sm text-gray-500">
                      3D Model Selected: {newDish.video.name}
                    </p>
                  ) : (
                    <video
                      src={previewVideo || ""}
                      controls
                      className="w-full h-32 sm:h-40 object-cover rounded-xl"
                    />
                  ))}

                <div className="flex justify-end gap-3 mt-4">
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-3xl border"
                    style={{
                      borderColor: colors.border,
                      color: colors.textSecondary,
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleSaveDish}
                    disabled={isSubmitting}
                    className="px-4 py-2 text-white rounded-3xl"
                    style={{
                      backgroundColor: isSubmitting ? "#aaa" : colors.primary,
                      cursor: isSubmitting ? "not-allowed" : "pointer",
                    }}
                  >
                    {isSubmitting
                      ? "Uploading..."
                      : editingDishId
                        ? "Update Dish"
                        : "Save Dish"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {isCategoryModalOpen && (
          <div className="fixed inset-0 bg-black/30 flex justify-center items-center z-50">
            <div
              className="w-full max-w-md mx-4 sm:mx-auto rounded-xl p-6"
              style={{
                backgroundColor: colors.card,
                boxShadow: colors.shadow,
              }}
            >
              <h2
                className="text-xl font-semibold mb-6"
                style={{ color: colors.textPrimary }}
              >
                Add Category
              </h2>

              <input
                type="text"
                placeholder="Category Name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border"
                style={{
                  backgroundColor: colors.white,
                  color: colors.textPrimary,
                  borderColor: colors.border,
                }}
              />

              {categoryError && (
                <p className="text-sm mt-2" style={{ color: colors.danger }}>
                  {categoryError}
                </p>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-6">
                <button
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-3xl border"
                  style={{
                    borderColor: colors.border,
                    color: colors.textSecondary,
                  }}
                >
                  Cancel
                </button>

                <button
                  onClick={handleAddCategory}
                  className="px-4 py-2 text-white rounded-3xl"
                  style={{ backgroundColor: colors.primary }}
                >
                  Save Category
                </button>
              </div>
            </div>
          </div>
        )}

        {deleteDish && (
          <div className="fixed inset-0 bg-black/30 flex  justify-center items-center z-50">
            <div
              className="w-full max-w-sm rounded-3xl p-6"
              style={{
                backgroundColor: colors.card,
                boxShadow: colors.shadow,
              }}
            >
              <h3
                className="text-lg font-semibold mb-4"
                style={{ color: colors.textPrimary }}
              >
                Confirm Delete
              </h3>

              <p className="mb-6">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-red-600">
                  {deleteDish?.name}
                </span>
                ?
              </p>

              <div className="flex justify-between items-center mt-4">
                <button
                  onClick={() => setDeleteDish(null)}
                  className="px-5 py-2 rounded-3xl border"
                  style={{
                    borderColor: colors.neutral[500],
                    color: colors.textSecondary,
                    backgroundColor: colors.white,
                  }}
                >
                  Cancel
                </button>

                <button
                  onClick={handleDeleteDish}
                  className="px-5 py-2 rounded-3xl text-white"
                  style={{ backgroundColor: colors.danger }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
        {deleteId && (
          <div className="fixed inset-0 bg-black/30 flex justify-center items-center z-50">
            <div
              className="w-full max-w-sm rounded-3xl p-6"
              style={{
                backgroundColor: colors.card,
                boxShadow: colors.shadow,
              }}
            >
              <h3
                className="text-lg font-semibold mb-4"
                style={{ color: colors.textPrimary }}
              >
                Confirm Delete
              </h3>

              <p className="mb-6" style={{ color: colors.textSecondary }}>
                Are you sure you want to delete this category?
              </p>

              <div className="flex justify-between items-center mt-4">
                <button
                  onClick={() => setDeleteId(null)}
                  className="px-5 py-2 rounded-3xl border"
                  style={{
                    borderColor: colors.neutral[500],
                    color: colors.textSecondary,
                    backgroundColor: colors.white,
                  }}
                >
                  Cancel
                </button>

                <button
                  onClick={handleDeleteCategory}
                  className="px-5 py-2 rounded-3xl text-white"
                  style={{ backgroundColor: colors.danger }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default MenuManagement;
