import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { toast } from '@/components/ui/use-toast';
import { useSupabase } from '@/contexts/SupabaseContext';
import { useAuth } from '@/contexts/AuthContext';
import { categoriesData } from '@/data/products';
import { generateBarcode, sanitizeText, sanitizeUrl, safeNumber } from '@/lib/utils';
import { Edit, Trash2, LogOut, Sparkles, TestTube, TrendingUp } from 'lucide-react';
import { testGeminiEdgeFunction } from '@/lib/testEdgeFunction';
import { fetchSubcategoriesByCategory } from '@/lib/subcategoryService';
import ExcelUploaderCard from '@/components/excel-import/ExcelUploaderCard';
import ExcelDataPreview from '@/components/excel-import/ExcelDataPreview';
import ExcelProcessingLogs from '@/components/excel-import/ExcelProcessingLogs';
import ExcelImportAction from '@/components/excel-import/ExcelImportAction';

const InventoryPage = () => {
    const navigate = useNavigate();
    const { supabase } = useSupabase();
    const { userRole, signOut, loading: authLoading } = useAuth();

    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    
    const getInitialFormData = () => ({
        name: '',
        description: '',
        price: '',
        discounted_price: '',
        stock: '',
        category: '',
        subcategory_id: '',
        published: false,
        main_image_url: '',
        image_1: '',
        image_2: '',
        image_3: '',
        main_store_name: '',
    });

    const [formData, setFormData] = useState(getInitialFormData());
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [aiPrompt, setAiPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [subcategories, setSubcategories] = useState([]);
    const [loadingSubcategories, setLoadingSubcategories] = useState(false);

    // Excel Import State
    const [activeTab, setActiveTab] = useState('manual');
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewData, setPreviewData] = useState([]);
    const [importLogs, setImportLogs] = useState([]);
    const [isImporting, setIsImporting] = useState(false);

    const storeOptions = useMemo(() => {
        const current = (formData.main_store_name || '').trim();
        const names = products
            .map(p => (p.main_store_name || '').trim())
            .filter(Boolean);
        const set = new Set(names);
        if (current && !set.has(current)) set.add(current);
        return [...set].sort((a, b) => a.localeCompare(b, 'ar'));
    }, [products, formData.main_store_name]);

    const canPublish = userRole === 'admin';
    const canUseFeature = userRole === 'admin' || userRole === 'assistant';

    const fetchProducts = useCallback(async () => {
        setLoadingProducts(true);
        const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
        if (error) {
            toast({ title: "Error fetching products", description: error.message, variant: "destructive" });
        } else {
            setProducts(data);
        }
        setLoadingProducts(false);
    }, [supabase]);

    useEffect(() => {
        if (authLoading) return;
        if (!canUseFeature) {
            toast({ title: "Access denied", description: "You don't have permission to view this page.", variant: "destructive" });
            navigate('/');
            return;
        }
        fetchProducts();
    }, [fetchProducts, canUseFeature, navigate, authLoading]);

    useEffect(() => {
        const loadSubcategories = async () => {
            setSubcategories([]);
            setFormData(prev => ({ ...prev, subcategory_id: '' }));

            if (formData.category && formData.category !== '') {
                setLoadingSubcategories(true);
                try {
                    const data = await fetchSubcategoriesByCategory(supabase, formData.category);
                    setSubcategories(data);
                } catch (error) {
                    console.error('Error loading subcategories:', error);
                    toast({ title: "خطأ في تحميل الأنواع", description: error.message, variant: "destructive" });
                } finally {
                    setLoadingSubcategories(false);
                }
            }
        };

        loadSubcategories();
    }, [formData.category, supabase]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleGenerateWithAI = async () => {
        if (!aiPrompt) {
            toast({ title: "Please enter a product description.", variant: "destructive" });
            return;
        }
        setIsGenerating(true);
        try {
            const { data: aiResponse, error: edgeError } = await supabase.functions.invoke('ai-add-product', {
                body: {
                    action: 'generateCompleteProduct',
                    description: aiPrompt
                }
            });

            if (edgeError) {
                throw new Error(edgeError.message || 'خطأ في خدمة الذكاء الاصطناعي');
            }

            if (!aiResponse.success) {
                throw new Error(aiResponse.error || 'فشل في توليد المنتج');
            }

            const aiData = aiResponse.data;

            if (!aiData || !aiData.name || !aiData.price || !aiData.stock) {
                throw new Error("البيانات المولدة غير مكتملة");
            }

            const barcode = await generateBarcode(supabase);

            const nameClean = sanitizeText(aiData.name, 160);
            const stockValueAI = Math.floor(safeNumber(aiData.stock || 1, { min: 0 }));
            const newProduct = {
                name: nameClean,
                description: sanitizeText(aiData.description || `منتج عالي الجودة - ${nameClean}`, 5000),
                price: safeNumber(aiData.price, { min: 0 }),
                discounted_price: safeNumber(aiData.discounted_price || 0, { min: 0 }),
                stock: stockValueAI,
                barcode: barcode,
                category: sanitizeText(aiData.category || 'uncategorized', 64),
                subcategory_id: null,
                published: false,
                slug: nameClean.toLowerCase().replace(/ /g, '-').replace(/[^\w\u0600-\u06FF-]+/g, ''),
                main_image_url: '',
                image_1: '',
                image_2: '',
                image_3: '',
                is_featured: stockValueAI >= 1 && stockValueAI <= 5,
                specifications: sanitizeText(aiData.specifications || '', 5000)
            };

            const { error: insertError } = await supabase.from('products').insert([newProduct]);
            if (insertError) throw insertError;

            toast({
                title: "✅ تم إضافة المنتج بنجاح",
                description: `تم إنشاء المنتج "${aiData.name}" بواسطة الذكاء الاصطناعي`
            });
            setAiPrompt('');
            await fetchProducts();
        } catch (error) {
            console.error('AI Product Generation Error:', error?.message || error);
            toast({
                title: "خطأ في توليد المنتج",
                description: error.message || 'حدث خطأ غير متوقع',
                variant: "destructive"
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name || '',
            description: product.description || '',
            price: product.price || '',
            discounted_price: product.discounted_price || '',
            stock: product.stock || '',
            category: product.category || '',
            subcategory_id: product.subcategory_id || '',
            published: product.published || false,
            main_image_url: product.main_image_url || '',
            image_1: product.image_1 || '',
            image_2: product.image_2 || '',
            image_3: product.image_3 || '',
            main_store_name: product.main_store_name || '',
        });
    };

    const handleDelete = async (productId) => {
        if (!window.confirm('هل أنت متأكد أنك تريد حذف هذا المنتج؟')) return;
        const { error } = await supabase.from('products').delete().eq('id', productId);
        if (error) {
            toast({ title: "خطأ في الحذف", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "تم حذف المنتج بنجاح" });
            await fetchProducts();
        }
    };

    const handleCancelEdit = () => {
        setEditingProduct(null);
        setFormData(getInitialFormData());
    };

    const handleSubmitManual = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            const barcode = editingProduct ? editingProduct.barcode : await generateBarcode(supabase);
            
            const nameClean = sanitizeText(formData.name, 160);
            const stockValue = Math.floor(safeNumber(formData.stock, { min: 0 }));

            const baseData = {
                name: nameClean,
                description: sanitizeText(formData.description, 5000),
                price: safeNumber(formData.price, { min: 0 }),
                discounted_price: safeNumber(formData.discounted_price || 0, { min: 0 }),
                stock: stockValue,
                category: sanitizeText(formData.category || 'uncategorized', 64),
                subcategory_id: formData.subcategory_id || null,
                published: canPublish ? !!formData.published : false,
                barcode,
                slug: nameClean.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
                main_store_name: sanitizeText(formData.main_store_name, 160),
                is_featured: stockValue >= 1 && stockValue <= 5,
            };

            const sanitizedData = {
                ...baseData,
                main_image_url: sanitizeUrl(formData.main_image_url),
                image_1: sanitizeUrl(formData.image_1),
                image_2: sanitizeUrl(formData.image_2),
                image_3: sanitizeUrl(formData.image_3),
            };

            let error;
            if (editingProduct) {
                delete sanitizedData.barcode;
                ({ error } = await supabase.from('products').update(sanitizedData).eq('id', editingProduct.id));
            } else {
                ({ error } = await supabase.from('products').insert([sanitizedData]));
            }
            
            if (error) throw error;

            toast({ title: editingProduct ? "تم تحديث المنتج بنجاح!" : "تمت إضافة المنتج بنجاح!" });
            handleCancelEdit();
            await fetchProducts();
        } catch (error) {
            toast({ title: "خطأ في العملية", description: error.message, variant: "destructive"});
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const handleLogout = async () => {
        await signOut();
        toast({ title: "تم تسجيل الخروج بنجاح" });
        navigate('/');
    };

    const handleTestEdgeFunction = async () => {
        try {
            toast({ title: "جاري اختبار Edge Function..." });
            const result = await testGeminiEdgeFunction();

            if (result.success) {
                toast({
                    title: "✅ Edge Function يعمل بنجاح",
                    description: "تم اختبار الاتصال بنجاح"
                });
                console.log('نتيجة الاختبار:', result.data);
            } else {
                toast({
                    title: "❌ فشل في اختبار Edge Function",
                    description: result.error,
                    variant: "destructive"
                });
            }
        } catch (error) {
            toast({
                title: "خطأ في الاختبار",
                description: error.message,
                variant: "destructive"
            });
        }
    };

    const FileInput = ({ name, value, onChange, placeholder, disabled }) => (
        <div className="relative">
            <input name={name} value={value || ''} onChange={onChange} placeholder={placeholder} className={`inventory-input pl-10 ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`} disabled={disabled} />
        </div>
    );

    const addLog = (message, type = 'info') => {
        const timestamp = new Date();
        setImportLogs(prev => [...prev, {
            message,
            type,
            timestamp
        }]);
    };

    const handleFileSelect = (fileName) => {
        setSelectedFile({ name: fileName });
    };

    const handleDataLoaded = (rows) => {
        setSelectedFile(prev => ({ ...prev, rows }));
        setPreviewData(rows);
        addLog(`✓ تم رفع وقراءة ${rows.length} منتج من الملف`, 'success');
        addLog('يرجى التحقق من البيانات ثم انقر على "استيراد المنتجات"', 'info');
        toast({
            title: 'نجح',
            description: `تم قراءة ${rows.length} منتج`
        });
    };

    const handleUploadError = (errorMsg) => {
        addLog(`خطأ: ${errorMsg}`, 'error');
        toast({
            title: 'خطأ في رفع الملف',
            description: errorMsg,
            variant: 'destructive'
        });
    };

    const handleImportSuccess = async () => {
        setIsImporting(false);
        await fetchProducts();
        
        setTimeout(() => {
            setSelectedFile(null);
            setPreviewData([]);
            setImportLogs([]);
            setActiveTab('manual');
        }, 2000);
    };

    return (
        <div className="inventory-main-container">
            <Header />
            <main className="flex-grow container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
                    <h1 className="inventory-page-header text-4xl">لوحة تحكم المخزن</h1>
                    <div className="flex flex-wrap gap-3">
                        <Button onClick={() => navigate('/')} variant="outline" className="inventory-button-secondary">العودة للمتجر</Button>
                        <Button onClick={() => navigate('/analytics')} className="inventory-button-secondary">
                            <TrendingUp className="w-4 h-4 mr-2" />
                            التحليلات
                        </Button>
                        <Button onClick={handleTestEdgeFunction} variant="secondary" className="inventory-button-secondary">
                            <TestTube className="w-4 h-4 mr-2" />
                            اختبار AI
                        </Button>
                        <Button onClick={handleLogout} variant="destructive" className="inventory-button-primary"><LogOut className="w-4 h-4 mr-2" />تسجيل الخروج</Button>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div style={{
                    display: "flex",
                    gap: "1rem",
                    marginBottom: "2rem",
                    borderBottom: "2px solid rgba(106, 0, 255, 0.2)",
                }}>
                    <button
                        onClick={() => setActiveTab("manual")}
                        style={{
                            padding: "0.75rem 1.5rem",
                            fontSize: "1rem",
                            fontWeight: "600",
                            fontFamily: "'Cairo', sans-serif",
                            background: "none",
                            border: "none",
                            color: activeTab === "manual" ? "white" : "rgba(255, 255, 255, 0.6)",
                            cursor: "pointer",
                            borderBottom: activeTab === "manual" ? "3px solid #FFD460" : "3px solid transparent",
                            transition: "all 0.3s ease",
                        }}
                    >
                        إضافة يدوية
                    </button>
                    <button
                        onClick={() => setActiveTab("bulk")}
                        style={{
                            padding: "0.75rem 1.5rem",
                            fontSize: "1rem",
                            fontWeight: "600",
                            fontFamily: "'Cairo', sans-serif",
                            background: "none",
                            border: "none",
                            color: activeTab === "bulk" ? "white" : "rgba(255, 255, 255, 0.6)",
                            cursor: "pointer",
                            borderBottom: activeTab === "bulk" ? "3px solid #FFD460" : "3px solid transparent",
                            transition: "all 0.3s ease",
                        }}
                    >
                        استيراد بالذكاء الاصطناعي
                    </button>
                </div>

                {activeTab === 'bulk' ? (
                    <div className="bulk-import-section">
                        <ExcelUploaderCard
                            onDataLoaded={handleDataLoaded}
                            onError={handleUploadError}
                            loading={isImporting}
                            fileName={selectedFile?.name}
                        />

                        {previewData.length > 0 && (
                            <>
                                <ExcelDataPreview data={previewData} />

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <div className="lg:col-span-2">
                                        <ExcelProcessingLogs logs={importLogs} isLoading={isImporting} />
                                    </div>
                                    <div>
                                        <ExcelImportAction
                                            previewData={previewData}
                                            onLog={addLog}
                                            onSuccess={handleImportSuccess}
                                            supabase={supabase}
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        {previewData.length === 0 && importLogs.length === 0 && (
                            <div style={{
                                textAlign: "center",
                                padding: "2rem",
                                color: "rgba(255, 255, 255, 0.6)",
                            }}>
                                <p>اختر ملف Excel لتبدأ الاستيراد</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-6 mt-8">
                        <div className="md:col-span-1 flex flex-col gap-6">
                        {canUseFeature && (
                            <div className="inventory-side-section">
                                <h2 className="inventory-section-title flex items-center gap-2 mb-5"><Sparkles className="w-5 h-5" />إضافة سريعة بالذكاء الاصطناعي</h2>
                                <div className="flex flex-col gap-4">
                                    <div className="inventory-form-group">
                                        <label htmlFor="ai-prompt" className="inventory-form-label">اسم المنتج أو وصف مختصر</label>
                                        <textarea id="ai-prompt" value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="مثال: سماعات بلوتوث مع خاصية عزل الضوضاء" className="inventory-textarea" rows="3"/>
                                    </div>
                                    <button onClick={handleGenerateWithAI} disabled={isGenerating} className="inventory-button-primary w-full">{isGenerating ? 'جاري الإنشاء...' : 'إنشاء وحفظ المنتج'}</button>
                                </div>
                            </div>
                        )}

                        <div className="inventory-side-section">
                            <h2 className="inventory-section-title mb-5">{editingProduct ? 'تعديل المنتج' : 'إضافة منتج يدوي'}</h2>
                            <form onSubmit={handleSubmitManual} className="flex flex-col gap-4">
                                <div className="inventory-form-group">
                                    <label className="inventory-form-label">اسم المنتج</label>
                                    <input name="name" value={formData.name} onChange={handleInputChange} placeholder="اسم المنتج" className="inventory-input" required />
                                </div>
                                <div className="inventory-form-group">
                                    <label className="inventory-form-label">اسم المتجر الرئيسي</label>
                                    <select name="main_store_name" value={formData.main_store_name} onChange={handleInputChange} className="inventory-select">
                                        <option value="">اختر اسم المتجر الرئيسي</option>
                                        {storeOptions.map((name) => (
                                            <option key={name} value={name}>{name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="inventory-form-group">
                                    <label className="inventory-form-label">الوصف</label>
                                    <textarea name="description" value={formData.description} onChange={handleInputChange} placeholder="الوصف" className="inventory-textarea" rows="3"/>
                                </div>
                                <div className="inventory-form-group">
                                    <label className="inventory-form-label">السعر الأصلي</label>
                                    <input name="price" type="number" value={formData.price} onChange={handleInputChange} placeholder="السعر الأصلي" className="inventory-input" required />
                                </div>
                                <div className="inventory-form-group">
                                    <label className="inventory-form-label">مقدار الخصم (اختياري)</label>
                                    <input name="discounted_price" type="number" value={formData.discounted_price} onChange={handleInputChange} placeholder="مقدار الخصم" className="inventory-input" />
                                </div>
                                <div className="inventory-form-group">
                                    <label className="inventory-form-label">الكمية</label>
                                    <input name="stock" type="number" value={formData.stock} onChange={handleInputChange} placeholder="الكمية" className="inventory-input" required />
                                </div>
                                <div className="inventory-form-group">
                                    <label className="inventory-form-label">الفئة</label>
                                    <select name="category" value={formData.category} onChange={handleInputChange} className="inventory-select">
                                        <option value="">اختر الفئة</option>
                                        {categoriesData.filter(c => c.id !== 'all').map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>

                                {formData.category && formData.category !== '' && (
                                    <div className="inventory-form-group">
                                        <label className="inventory-form-label">اختيار النوع</label>
                                        <select name="subcategory_id" value={formData.subcategory_id} onChange={handleInputChange} className="inventory-select" disabled={loadingSubcategories}>
                                            <option value="">اختر النوع</option>
                                            {loadingSubcategories ? (
                                                <option disabled>جاري تحميل الأنواع...</option>
                                            ) : (
                                                subcategories.map(sub => <option key={sub.id} value={sub.id}>{sub.name_ar || sub.name}</option>)
                                            )}
                                        </select>
                                    </div>
                                )}

                                <div className="inventory-form-group">
                                    <label className="inventory-form-label">الصورة الرئيسية</label>
                                    <FileInput name="main_image_url" value={formData.main_image_url} onChange={handleInputChange} placeholder="رابط الصورة الرئيسية" />
                                </div>
                                <div className="inventory-form-group">
                                    <label className="inventory-form-label">صورة فرعية 1</label>
                                    <FileInput name="image_1" value={formData.image_1} onChange={handleInputChange} placeholder="رابط صورة فرعية 1" />
                                </div>
                                <div className="inventory-form-group">
                                    <label className="inventory-form-label">صورة فرعية 2</label>
                                    <FileInput name="image_2" value={formData.image_2} onChange={handleInputChange} placeholder="رابط صورة فرعية 2" />
                                </div>
                                <div className="inventory-form-group">
                                    <label className="inventory-form-label">صورة فرعية 3</label>
                                    <FileInput name="image_3" value={formData.image_3} onChange={handleInputChange} placeholder="رابط صورة فرعية 3" />
                                </div>
                                
                                {canPublish && (
                                    <div className="flex items-center gap-3 py-2">
                                        <input type="checkbox" id="published" name="published" checked={formData.published} onChange={handleInputChange} className="inventory-checkbox" />
                                        <label htmlFor="published" className="inventory-form-label mb-0">نشر المنتج؟</label>
                                    </div>
                                )}
                                <div className="flex gap-3 pt-4">
                                    {editingProduct && <button type="button" onClick={handleCancelEdit} className="inventory-button-secondary flex-1">إلغاء</button>}
                                    <button type="submit" disabled={isSubmitting} className="inventory-button-primary flex-1">{isSubmitting ? 'جاري الحفظ...' : (editingProduct ? 'حفظ التعديلات' : 'إضافة المنتج')}</button>
                                </div>
                            </form>
                        </div>
                    </div>

                    <div className="md:col-span-2 inventory-main-section">
                        <h2 className="inventory-section-title mb-6">قائمة المنتجات</h2>
                        <div className="max-h-[80vh] overflow-y-auto pr-4">
                            {loadingProducts ? (
                                <p className="text-center text-gray-500 py-8">جاري تحميل المنتجات...</p>
                            ) : products.length > 0 ? (
                                <div className="space-y-3">
                                    {products.map(p => {
                                        const canModify = userRole === 'admin' || !p.published;
                                        return (
                                            <div key={p.id} className="inventory-product-item">
                                                <div className="inventory-product-info">
                                                    <p className="inventory-product-name">{p.name}</p>
                                                    <p className="inventory-product-meta">الكمية: <span style={{ fontWeight: '600' }}>{p.stock}</span> | الباركود: <span style={{ fontWeight: '600' }}>{p.barcode}</span></p>
                                                    <span className={`inventory-product-status ${p.published ? 'inventory-product-status-published' : 'inventory-product-status-draft'}`}>
                                                        {p.published ? '✓ منشور' : '⊗ غير منشور'}
                                                    </span>
                                                </div>
                                                <div className="inventory-action-buttons">
                                                    <button onClick={() => handleEdit(p)} disabled={!canModify} className="inventory-action-button" title="تعديل">
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => handleDelete(p.id)} disabled={!canModify} className="inventory-action-button delete" title="حذف">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="inventory-empty-state">لا توجد منتجات. ابدأ بإضافة منتج جديد!</p>
                            )}
                        </div>
                    </div>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
};

export default InventoryPage;
