import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { 
  Save, 
  Plus, 
  Trash2, 
  Palette,
  Type,
  Image as ImageIcon,
  Eye
} from 'lucide-react';
import { toast } from '../hooks/use-toast';

const FONT_OPTIONS = [
  { value: 'Inter, system-ui, sans-serif', label: 'Inter' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: 'Arial, sans-serif', label: 'Arial' },
  { value: 'Helvetica, sans-serif', label: 'Helvetica' },
  { value: '"Courier New", monospace', label: 'Courier New' },
  { value: 'Verdana, sans-serif', label: 'Verdana' },
  { value: '"Times New Roman", serif', label: 'Times New Roman' },
  { value: '"Comic Sans MS", cursive', label: 'Comic Sans MS' }
];

const BUTTON_STYLES = [
  { value: 'solid', label: 'Solid' },
  { value: 'outline', label: 'Outline' },
  { value: 'gradient', label: 'Gradient' }
];

const AdminThemeModal = ({ onClose }) => {
  const { isAdmin } = useAuth();
  const { currentTheme, allThemes, updateTheme, saveTheme, deleteTheme } = useTheme();
  const [selectedThemeId, setSelectedThemeId] = useState(currentTheme?.id);
  const [editingTheme, setEditingTheme] = useState(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  useEffect(() => {
    if (selectedThemeId) {
      const theme = allThemes.find(t => t.id === selectedThemeId) || currentTheme;
      setEditingTheme({ ...theme });
    }
  }, [selectedThemeId, allThemes, currentTheme]);

  if (!isAdmin()) {
    return null;
  }

  const handleCreateNew = () => {
    const newTheme = {
      id: null,
      name: 'New Theme',
      isDefault: false,
      backgroundImage: '',
      backgroundColor: '#ffffff',
      primaryColor: '#8b5cf6',
      secondaryColor: '#6366f1',
      textColor: '#1f2937',
      fontFamily: 'Inter, system-ui, sans-serif',
      buttonStyle: 'solid',
      buttonImage: ''
    };
    setEditingTheme(newTheme);
    setIsCreatingNew(true);
  };

  const handleSave = () => {
    if (!editingTheme.name.trim()) {
      toast({
        title: 'Error',
        description: 'Theme name is required',
        variant: 'destructive'
      });
      return;
    }

    const savedTheme = saveTheme(editingTheme);
    setSelectedThemeId(savedTheme.id);
    setIsCreatingNew(false);
    
    toast({
      title: 'Success',
      description: 'Theme saved successfully'
    });
  };

  const handleApply = () => {
    if (editingTheme?.id) {
      updateTheme(editingTheme.id);
      toast({
        title: 'Success',
        description: 'Theme applied successfully'
      });
    }
  };

  const handleDelete = () => {
    if (editingTheme?.isDefault) {
      toast({
        title: 'Error',
        description: 'Cannot delete default theme',
        variant: 'destructive'
      });
      return;
    }

    if (window.confirm('Are you sure you want to delete this theme?')) {
      deleteTheme(editingTheme.id);
      setSelectedThemeId(allThemes[0]?.id);
      toast({
        title: 'Success',
        description: 'Theme deleted successfully'
      });
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Palette className="w-5 h-5 text-white" />
            </div>
            <div>
              <DialogTitle>Theme Customization</DialogTitle>
              <DialogDescription>
                Customize the visual appearance of your Asana workspace
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar - Theme List */}
          <div className="w-64 border-r border-gray-200 bg-gray-50">
            <div className="p-4">
              <Button 
                onClick={handleCreateNew} 
                className="w-full mb-4"
                size="sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create New Theme
              </Button>
              <Separator className="mb-4" />
              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {allThemes.map((theme) => (
                    <button
                      key={theme.id}
                      onClick={() => {
                        setSelectedThemeId(theme.id);
                        setIsCreatingNew(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                        selectedThemeId === theme.id
                          ? 'bg-white shadow-sm border border-purple-200'
                          : 'hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                          style={{ backgroundColor: theme.primaryColor }}
                        />
                        <span className="text-sm font-medium text-gray-700">{theme.name}</span>
                        {theme.isDefault && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full ml-auto">
                            Default
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>

          {/* Main Content - Theme Editor */}
          <div className="flex-1 overflow-hidden">
            <ScrollArea className="h-[500px]">
              <div className="p-6">
                {editingTheme && (
                  <Tabs defaultValue="colors" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 mb-6">
                      <TabsTrigger value="colors">Colors</TabsTrigger>
                      <TabsTrigger value="background">Background</TabsTrigger>
                      <TabsTrigger value="typography">Typography</TabsTrigger>
                      <TabsTrigger value="buttons">Buttons</TabsTrigger>
                    </TabsList>

                    {/* Colors Tab */}
                    <TabsContent value="colors" className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="themeName">Theme Name</Label>
                        <Input
                          id="themeName"
                          value={editingTheme.name}
                          onChange={(e) => setEditingTheme({ ...editingTheme, name: e.target.value })}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="primaryColor">Primary Color</Label>
                          <div className="flex gap-2">
                            <Input
                              id="primaryColor"
                              type="color"
                              value={editingTheme.primaryColor}
                              onChange={(e) => setEditingTheme({ ...editingTheme, primaryColor: e.target.value })}
                              className="w-20 h-10 cursor-pointer"
                            />
                            <Input
                              type="text"
                              value={editingTheme.primaryColor}
                              onChange={(e) => setEditingTheme({ ...editingTheme, primaryColor: e.target.value })}
                              className="flex-1"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="secondaryColor">Secondary Color</Label>
                          <div className="flex gap-2">
                            <Input
                              id="secondaryColor"
                              type="color"
                              value={editingTheme.secondaryColor}
                              onChange={(e) => setEditingTheme({ ...editingTheme, secondaryColor: e.target.value })}
                              className="w-20 h-10 cursor-pointer"
                            />
                            <Input
                              type="text"
                              value={editingTheme.secondaryColor}
                              onChange={(e) => setEditingTheme({ ...editingTheme, secondaryColor: e.target.value })}
                              className="flex-1"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="textColor">Text Color</Label>
                          <div className="flex gap-2">
                            <Input
                              id="textColor"
                              type="color"
                              value={editingTheme.textColor}
                              onChange={(e) => setEditingTheme({ ...editingTheme, textColor: e.target.value })}
                              className="w-20 h-10 cursor-pointer"
                            />
                            <Input
                              type="text"
                              value={editingTheme.textColor}
                              onChange={(e) => setEditingTheme({ ...editingTheme, textColor: e.target.value })}
                              className="flex-1"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="backgroundColor">Background Color</Label>
                          <div className="flex gap-2">
                            <Input
                              id="backgroundColor"
                              type="color"
                              value={editingTheme.backgroundColor}
                              onChange={(e) => setEditingTheme({ ...editingTheme, backgroundColor: e.target.value })}
                              className="w-20 h-10 cursor-pointer"
                            />
                            <Input
                              type="text"
                              value={editingTheme.backgroundColor}
                              onChange={(e) => setEditingTheme({ ...editingTheme, backgroundColor: e.target.value })}
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    {/* Background Tab */}
                    <TabsContent value="background" className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="backgroundImage">Background Image URL</Label>
                        <Input
                          id="backgroundImage"
                          type="url"
                          placeholder="https://example.com/image.jpg"
                          value={editingTheme.backgroundImage}
                          onChange={(e) => setEditingTheme({ ...editingTheme, backgroundImage: e.target.value })}
                        />
                        <p className="text-xs text-gray-500">
                          Enter a URL to a background image. Leave empty for solid color.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="backgroundFile">Or Upload Background Image (JPG/PNG)</Label>
                        <Input
                          id="backgroundFile"
                          type="file"
                          accept="image/jpeg,image/png,image/jpg"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                setEditingTheme({ ...editingTheme, backgroundImage: reader.result });
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="cursor-pointer"
                        />
                        <p className="text-xs text-gray-500">
                          Upload a local image file (max 2MB recommended)
                        </p>
                      </div>

                      {editingTheme.backgroundImage && (
                        <div className="space-y-2">
                          <Label>Preview</Label>
                          <div className="rounded-lg overflow-hidden border border-gray-200">
                            <img 
                              src={editingTheme.backgroundImage} 
                              alt="Background preview" 
                              className="w-full h-40 object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingTheme({ ...editingTheme, backgroundImage: '' })}
                          >
                            Remove Background Image
                          </Button>
                        </div>
                      )}
                    </TabsContent>

                    {/* Typography Tab */}
                    <TabsContent value="typography" className="space-y-4">
                      <div className="space-y-2">
                        <Label>Font Family</Label>
                        <Select 
                          value={editingTheme.fontFamily} 
                          onValueChange={(value) => setEditingTheme({ ...editingTheme, fontFamily: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FONT_OPTIONS.map((font) => (
                              <SelectItem key={font.value} value={font.value}>
                                <span style={{ fontFamily: font.value }}>{font.label}</span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-sm mb-2 text-gray-600">Preview:</p>
                        <div style={{ fontFamily: editingTheme.fontFamily }}>
                          <h3 className="text-xl font-bold mb-2">Heading Text</h3>
                          <p className="text-sm text-gray-600">
                            The quick brown fox jumps over the lazy dog. This is how your text will look with the selected font.
                          </p>
                        </div>
                      </div>
                    </TabsContent>

                    {/* Buttons Tab */}
                    <TabsContent value="buttons" className="space-y-4">
                      <div className="space-y-2">
                        <Label>Button Style</Label>
                        <Select 
                          value={editingTheme.buttonStyle} 
                          onValueChange={(value) => setEditingTheme({ ...editingTheme, buttonStyle: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {BUTTON_STYLES.map((style) => (
                              <SelectItem key={style.value} value={style.value}>
                                {style.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="buttonImage">Button Background Image URL (Optional)</Label>
                        <Input
                          id="buttonImage"
                          type="url"
                          placeholder="https://example.com/button-texture.jpg"
                          value={editingTheme.buttonImage}
                          onChange={(e) => setEditingTheme({ ...editingTheme, buttonImage: e.target.value })}
                        />
                        <p className="text-xs text-gray-500">
                          Add a texture or pattern to buttons (works best with subtle patterns)
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="buttonFile">Or Upload Button Background (JPG/PNG)</Label>
                        <Input
                          id="buttonFile"
                          type="file"
                          accept="image/jpeg,image/png,image/jpg"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                setEditingTheme({ ...editingTheme, buttonImage: reader.result });
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="cursor-pointer"
                        />
                        <p className="text-xs text-gray-500">
                          Upload a local image for button backgrounds
                        </p>
                      </div>

                      {editingTheme.buttonImage && (
                        <div className="space-y-2">
                          <Label>Button Background Preview</Label>
                          <div className="rounded-lg overflow-hidden border border-gray-200 h-20">
                            <img 
                              src={editingTheme.buttonImage} 
                              alt="Button background preview" 
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingTheme({ ...editingTheme, buttonImage: '' })}
                          >
                            Remove Button Background
                          </Button>
                        </div>
                      )}

                      <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-sm mb-2 text-gray-600">Button Preview:</p>
                        <Button 
                          className="w-full"
                          style={{
                            backgroundColor: editingTheme.primaryColor,
                            backgroundImage: editingTheme.buttonImage ? `url(${editingTheme.buttonImage})` : 'none',
                            backgroundSize: 'cover',
                            fontFamily: editingTheme.fontFamily
                          }}
                        >
                          Primary Button
                        </Button>
                        <Button 
                          variant="outline" 
                          className="w-full"
                          style={{ fontFamily: editingTheme.fontFamily }}
                        >
                          Secondary Button
                        </Button>
                      </div>
                    </TabsContent>
                  </Tabs>
                )}
              </div>
            </ScrollArea>

            {/* Footer Actions */}
            <div className="p-6 pt-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {editingTheme && !editingTheme.isDefault && !isCreatingNew && (
                    <Button variant="destructive" onClick={handleDelete} size="sm">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={onClose}>
                    Close
                  </Button>
                  <Button onClick={handleSave}>
                    <Save className="w-4 h-4 mr-2" />
                    Save Theme
                  </Button>
                  {!isCreatingNew && (
                    <Button onClick={handleApply} variant="default">
                      <Eye className="w-4 h-4 mr-2" />
                      Apply Theme
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdminThemeModal;
