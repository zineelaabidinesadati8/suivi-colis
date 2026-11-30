<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;use App\Models\User;use Illuminate\Http\Request;
class AdminController extends Controller {public function users(){return User::select('id','name','email','role','phone','active','created_at')->latest()->paginate(30);} public function updateUser(Request $r,User $user){$d=$r->validate(['active'=>'sometimes|boolean','role'=>'sometimes|in:ADMIN,CLIENT,LIVREUR','name'=>'sometimes|string','phone'=>'nullable|string']);$user->update($d);return $user;} public function stats(){return ['users'=>User::count(),'clients'=>User::where('role','CLIENT')->count(),'couriers'=>User::where('role','LIVREUR')->count(),'colis'=>\App\Models\Colis::count(),'delivered'=>\App\Models\Colis::where('status','LIVRE')->count()];}}
